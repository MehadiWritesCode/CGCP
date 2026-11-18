"use server";

/*
 * CGCP - Citizen-Government Connect Platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

import { createClient } from "@/lib/supabase/server";
import Groq from "groq-sdk";
import { extractJson } from "@/lib/groq-json";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY! });

// ============================================================
// Config
// ============================================================
const MAX_CANDIDATES = 8; // cap how many reports we send to the LLM per call
const DUPLICATE_THRESHOLD = 60;
const GROQ_MODEL = "openai/gpt-oss-120b";
const GROQ_MAX_TOKENS = 3000; // generous headroom so 8 candidates never truncate
const GROQ_MAX_RETRIES = 2; // retries only for truncation / malformed JSON

// Slim comparison shape — no per-item reasoning to keep tokens low.
// We only ask the model for a single reasoning string for the top match.
interface AIComparison {
  reportId: string;
  similarityScore: number;
}

interface AIDuplicateResponse {
  comparisons: AIComparison[];
  isDuplicate: boolean;
  topMatchId: string | null;
  topMatchScore: number;
  topMatchReasoning: string;
}

interface DuplicateResult {
  isDuplicate: boolean;
  similarityScore: number;
  matchedReportId: string | null;
  reasoning: string;
}

const defaultResult: DuplicateResult = {
  isDuplicate: false,
  similarityScore: 0,
  matchedReportId: null,
  reasoning: "No duplicates found",
};

// ============================================================
// FUNCTION 1: Get Nearby Reports (Deprecated - kept for compatibility)
// ============================================================
export async function getNearbyReports(params: {
  latitude: number;
  longitude: number;
  category?: string;
  radiusKm?: number;
}) {
  console.warn(
    "⚠️ getNearbyReports called - GPS-based detection is deprecated, using address-based instead",
  );
  return [];
}

// ============================================================
// Helper: normalize an address string for comparison
// ============================================================
function normalizeAddress(addr: string): string {
  return addr
    .toLowerCase()
    .normalize("NFC")
    .replace(/[.,;:!?()'"]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

// ============================================================
// Helper: does a candidate report's address match the new report's?
// Bidirectional substring match on normalized strings.
// ============================================================
function isSameLocation(candidateAddr: string, newAddr: string): boolean {
  const a = normalizeAddress(candidateAddr);
  const b = normalizeAddress(newAddr);
  if (!a || !b) return false;
  return a.includes(b) || b.includes(a);
}

// ============================================================
// Helper: build the Groq prompt (kept short — no per-item reasoning
// requested, which is what was blowing past max_tokens before)
// ============================================================
interface CandidateReport {
  id: string;
  title: string;
  description: string;
  address: string | null;
  created_at: string;
  status: string;
}

function buildPrompt(params: {
  title: string;
  description: string;
  address: string;
  category: string;
  candidates: CandidateReport[];
}): string {
  const { title, description, address, category, candidates } = params;

  return `আপনি বাংলাদেশের নাগরিক রিপোর্ট যাচাই করছেন। নতুন এবং বিদ্যমান রিপোর্টগুলি তুলনা করুন।

**নতুন রিপোর্ট:**
- শিরোনাম: ${title}
- বর্ণনা: ${description}
- অবস্থান: ${address}
- ক্যাটাগরি: ${category}

**বিদ্যমান যাচাইকৃত রিপোর্ট (একই বা কাছাকাছি অবস্থানে, গত ৩০ দিন):**
${candidates
  .map(
    (r, i) => `
${i + 1}. ID: ${r.id}
   শিরোনাম: "${r.title}"
   বর্ণনা: "${r.description}"
   অবস্থান: "${r.address ?? "অজানা"}"
   তারিখ: ${new Date(r.created_at).toLocaleDateString("bn-BD")}
   অবস্থা: ${r.status}
`,
  )
  .join("\n")}

**নির্দেশনা:**
একই ঘটনা কিনা তা দেখুন - শিরোনাম, বর্ণনা এবং অবস্থান অনুযায়ী।

প্রতিটি বিদ্যমান রিপোর্টের জন্য সাদৃশ্য স্কোর (০-১০০) নির্ধারণ করুন:
- ০-৫০: সম্পূর্ণ ভিন্ন ঘটনা
- ৫১-৬৯: সম্পর্কিত কিন্তু সম্ভবত ভিন্ন
- ৭০-১০০: একই ঘটনা (সম্ভাব্য ডুপ্লিকেট)

শুধুমাত্র "topMatchReasoning" ফিল্ডে ব্যাখ্যা দিন (সর্বোচ্চ ১৫ শব্দ)। অন্য কোনো reasoning ফিল্ড লিখবেন না — এটা response সংক্ষিপ্ত রাখতে সাহায্য করবে।

**শুধুমাত্র এই কম্প্যাক্ট JSON ফর্ম্যাটে উত্তর দিন, অন্য কিছু নয় — কোনো markdown, কোনো code fence না:**
{"comparisons":[{"reportId":"uuid","similarityScore":85}],"isDuplicate":true,"topMatchId":"uuid-or-null","topMatchScore":85,"topMatchReasoning":"সংক্ষিপ্ত কারণ"}`;
}

// ============================================================
// Helper: single Groq call with truncation detection
// ============================================================
async function callGroqForDuplicates(
  prompt: string,
): Promise<{ parsed: AIDuplicateResponse | null; truncated: boolean }> {
  const response = await groq.chat.completions.create({
    model: GROQ_MODEL,
    messages: [{ role: "user", content: prompt }],
    max_tokens: GROQ_MAX_TOKENS,
    temperature: 0.15,
    include_reasoning: false,
  });

  const choice = response.choices[0];
  const rawText = choice?.message?.content ?? "";
  const truncated = choice?.finish_reason === "length";

  if (truncated) {
    console.warn(
      "⚠️ [checkDuplicateWithAI] Groq response truncated (finish_reason=length) — JSON likely incomplete",
    );
  }

  console.log("📝 Groq Raw Response:", rawText);

  const parsed = extractJson<AIDuplicateResponse>(rawText);
  return { parsed, truncated };
}

// ============================================================
// Helper: call Groq with retry on truncation / bad JSON
// ============================================================
async function getDuplicateComparison(
  prompt: string,
): Promise<AIDuplicateResponse | null> {
  let lastTruncated = false;

  for (let attempt = 1; attempt <= GROQ_MAX_RETRIES; attempt++) {
    try {
      console.log(
        `📡 Calling Groq API (attempt ${attempt}/${GROQ_MAX_RETRIES})...`,
      );
      const { parsed, truncated } = await callGroqForDuplicates(prompt);

      if (parsed) {
        console.log("✅ Groq API call successful, JSON parsed");
        return parsed;
      }

      lastTruncated = truncated;
      console.warn(
        `❌ Failed to extract JSON from Groq response (attempt ${attempt}/${GROQ_MAX_RETRIES}, truncated=${truncated})`,
      );
    } catch (groqErr) {
      console.error(
        `❌ Groq API call failed (attempt ${attempt}/${GROQ_MAX_RETRIES}):`,
        groqErr instanceof Error ? groqErr.message : groqErr,
      );
    }
  }

  console.error(
    `❌ Giving up after ${GROQ_MAX_RETRIES} attempts (lastTruncated=${lastTruncated})`,
  );
  return null;
}

// ============================================================
// FUNCTION 2: Check Duplicate with AI (Address-based)
// ============================================================
export async function checkDuplicateWithAI(params: {
  reportId: string;
  title: string;
  description: string;
  category: string;
  address?: string | null;
}): Promise<DuplicateResult> {
  const supabase = await createClient();

  console.log("=".repeat(80));
  console.log("🔍 checkDuplicateWithAI START");
  console.log("=".repeat(80));
  console.log("📋 New Report Details:", {
    reportId: params.reportId,
    title: params.title,
    description: params.description,
    category: params.category,
    address: params.address,
  });

  if (!params.address || params.address.trim() === "") {
    console.warn("⚠️ No address provided - skipping duplicate check");
    return defaultResult;
  }

  try {
    console.log("🔄 Fetching candidate reports from database...");

    const { data: allReports, error: fetchError } = await supabase
      .from("reports")
      .select("id, title, description, address, created_at, status")
      .eq("sub_category", params.category)
      .in("status", ["ai_verified", "assigned", "in_progress"])
      .neq("id", params.reportId)
      .gt(
        "created_at",
        new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      );

    if (fetchError) {
      console.error(
        "[checkDuplicateWithAI] DB fetch error:",
        fetchError.message,
      );
      return defaultResult;
    }

    console.log(
      `✅ Fetched ${allReports?.length ?? 0} same-category reports (last 30 days)`,
    );

    if (!allReports || allReports.length === 0) {
      console.log("⚠️ No candidate reports found");
      return defaultResult;
    }

    // Filter by address similarity
    const nearbyReports = allReports.filter((r) => {
      if (!r.address) {
        console.warn(`⚠️ Report ${r.id} has no address`);
        return false;
      }
      const match = isSameLocation(r.address, params.address!);
      console.log(
        `${match ? "✅" : "❌"} Report ${r.id}: address="${r.address}"`,
      );
      return match;
    });

    console.log(
      `\n🎯 ${nearbyReports.length} report(s) with same/similar location`,
    );

    if (nearbyReports.length === 0) {
      console.log("⚠️ No reports at same location");
      return defaultResult;
    }

    // Cap candidates sent to the LLM — most recent first, so we always
    // compare against the freshest (most relevant) reports if there are
    // more than MAX_CANDIDATES matches.
    const candidates = [...nearbyReports]
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      )
      .slice(0, MAX_CANDIDATES);

    console.log(
      `\n🤖 Sending ${candidates.length} candidate(s) to Groq for AI comparison...`,
    );

    const prompt = buildPrompt({
      title: params.title,
      description: params.description,
      address: params.address,
      category: params.category,
      candidates,
    });

    const parsed = await getDuplicateComparison(prompt);

    if (!parsed) {
      console.warn(
        "❌ Duplicate check failed after retries — falling back to not-duplicate",
      );
      console.log("=".repeat(80));
      return defaultResult;
    }

    console.log("\n📊 Parsed AI Result:", {
      isDuplicate: parsed.isDuplicate,
      topMatchScore: parsed.topMatchScore,
      topMatchId: parsed.topMatchId,
      comparisonsCount: parsed.comparisons?.length ?? 0,
    });

    const topScore = Number(parsed.topMatchScore) || 0;

    if (topScore >= DUPLICATE_THRESHOLD && parsed.topMatchId) {
      console.log(
        `\n🚨 Similarity score ${topScore} >= ${DUPLICATE_THRESHOLD} threshold`,
      );

      // Guard against AI hallucinating a reportId that isn't in our candidate list
      const validMatch = candidates.find((r) => r.id === parsed.topMatchId);

      if (!validMatch) {
        console.warn(
          `⚠️ AI hallucination detected: topMatchId="${parsed.topMatchId}" not in candidate list`,
          { candidateIds: candidates.map((r) => r.id) },
        );
        console.log("=".repeat(80));
        return defaultResult;
      }

      const reasoning =
        parsed.topMatchReasoning?.trim() || "High similarity detected";

      console.log(
        `\n✅ DUPLICATE CONFIRMED:\n   Matched Report ID: ${parsed.topMatchId}\n   Similarity Score: ${topScore}\n   Reason: ${reasoning}`,
      );
      console.log("=".repeat(80));

      return {
        isDuplicate: true,
        similarityScore: topScore,
        matchedReportId: parsed.topMatchId,
        reasoning,
      };
    }

    console.log(
      `\n✅ Similarity score ${topScore} below ${DUPLICATE_THRESHOLD} threshold - NOT a duplicate`,
    );
    console.log("=".repeat(80));

    return defaultResult;
  } catch (err) {
    console.error(
      "❌ Unexpected error:",
      err instanceof Error ? err.message : err,
    );
    console.log("=".repeat(80));
    return defaultResult;
  }
}
