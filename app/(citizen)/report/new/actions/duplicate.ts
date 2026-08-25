"use server";

import { createClient } from "@/lib/supabase/server";
import Groq from "groq-sdk";
import { extractJson } from "@/lib/groq-json";

// Typed shape of AI comparison result from Groq
interface AIComparison {
  reportId: string;
  similarityScore: number;
  reasoning: string;
}

function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number,
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

export async function getNearbyReports(params: {
  latitude: number;
  longitude: number;
  category?: string;
  radiusKm?: number;
}) {
  const supabase = await createClient();
  const radius = params.radiusKm ?? 0.5;

  try {
    let query = supabase
      .from("reports")
      .select(
        "id, title, description, sub_category, status, latitude, longitude, created_at",
      )
      // CHANGED (today): was -> .eq("status", "ai_verified")
      // Reason: verifyReport.ts moves status from "ai_verified" to "assigned"
      // immediately after a department is found, so almost no report ever
      // stays at "ai_verified" for long. The ai_verified boolean column
      // stays true regardless of status, so we check that instead.
      .eq("ai_verified", true)
      .gt(
        "created_at",
        new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      );

    if (params.category) {
      query = query.eq("sub_category", params.category);
    }

    const { data: allReports, error } = await query;

    // ADDED: log query failure / candidate count so production logs make it
    // easy to tell whether the issue is in the query or the distance filter
    if (error) {
      console.error("[getNearbyReports] DB query error:", error.message);
      return [];
    }
    console.log(
      `[getNearbyReports] Fetched ${allReports?.length ?? 0} ai_verified candidates (category=${params.category ?? "any"})`,
    );

    if (!allReports) return [];

    const result = allReports
      .filter((r) => {
        if (r.latitude == null || r.longitude == null) return false;
        const dist = calculateDistance(
          params.latitude,
          params.longitude,
          r.latitude,
          r.longitude,
        );
        return dist <= radius;
      })
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
      )
      .slice(0, 5)
      .map((r) => ({
        id: r.id,
        title: r.title,
        description: r.description,
        category: r.sub_category,
        status: r.status,
        createdAt: r.created_at,
        latitude: r.latitude!,
        longitude: r.longitude!,
        distanceKm: calculateDistance(
          params.latitude,
          params.longitude,
          r.latitude!,
          r.longitude!,
        ),
      }));

    // ADDED: log how many candidates survived the radius filter
    console.log(
      `[getNearbyReports] ${result.length} report(s) within ${radius}km`,
    );

    return result;
  } catch (err) {
    console.error("getNearbyReports error:", err);
    return [];
  }
}

export async function checkDuplicateWithAI(params: {
  reportId: string;
  title: string;
  description: string;
  category: string;
  latitude: number;
  longitude: number;
}): Promise<{
  isDuplicate: boolean;
  similarityScore: number;
  matchedReportId: string | null;
  reasoning: string;
}> {
  const supabase = await createClient();
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY! });

  const defaultResult = {
    isDuplicate: false,
    similarityScore: 0,
    matchedReportId: null,
    reasoning: "No duplicates found",
  };

  console.log(
    `[checkDuplicateWithAI] START reportId=${params.reportId} category=${params.category} lat=${params.latitude} lon=${params.longitude}`,
  );

  try {
    const { data: allReports, error: fetchError } = await supabase
      .from("reports")
      .select("id, title, description, latitude, longitude, created_at")
      .eq("sub_category", params.category)
      // CHANGED (today): was -> .eq("status", "ai_verified")
      // Reason: same bug as above — "ai_verified" status is transient, so a
      // previously verified report (already moved to "assigned" /
      // "in_progress" etc.) never showed up as a candidate. Checking the
      // ai_verified boolean instead works regardless of current status.
      .eq("ai_verified", true)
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
      `[checkDuplicateWithAI] Fetched ${allReports?.length ?? 0} same-category ai_verified reports (last 30 days)`,
    );

    if (!allReports || allReports.length === 0) {
      console.log(
        "[checkDuplicateWithAI] No candidate reports found, skipping AI call",
      );
      return defaultResult;
    }

    const nearbyReports = allReports.filter((r) => {
      if (r.latitude == null || r.longitude == null) return false;
      const dist = calculateDistance(
        params.latitude,
        params.longitude,
        r.latitude,
        r.longitude,
      );
      return dist <= 1;
    });

    console.log(
      `[checkDuplicateWithAI] ${nearbyReports.length} of those are within 1km`,
      nearbyReports.map((r) => ({ id: r.id, title: r.title })),
    );

    if (nearbyReports.length === 0) return defaultResult;

    console.log(
      `[checkDuplicateWithAI] Sending ${Math.min(nearbyReports.length, 8)} candidates to Groq...`,
    );

    const prompt = `You are verifying citizen reports from Bangladesh for duplicates.

New report being submitted:
- Title: ${params.title}
- Description: ${params.description}

Existing verified reports within 1km (same category, last 30 days):
${nearbyReports
  .slice(0, 8)
  .map(
    (r, i) => `
${i + 1}. ID: ${r.id}
   Title: "${r.title}"
   Description: "${r.description}"
   Date: ${new Date(r.created_at).toLocaleDateString("en-BD")}
`,
  )
  .join("\n")}

For each existing report, give a similarity score (0-100):
- 0-40: Completely different incident
- 41-69: Related but possibly different
- 70-100: Same incident (DUPLICATE)

Respond ONLY in strict JSON, no extra text:
{
  "comparisons": [
    {
      "reportId": "uuid-here",
      "similarityScore": 85,
      "reasoning": "Same road damage at same location"
    }
  ],
  "isDuplicate": true,
  "topMatchId": "uuid-here",
  "topMatchScore": 85
}`;

    let response;
    try {
      response = await groq.chat.completions.create({
        model: "openai/gpt-oss-120b",
        messages: [{ role: "user", content: prompt }],
        max_tokens: 600,
        temperature: 0.1,
        // Keep GPT-OSS's internal reasoning out of message.content so it
        // doesn't break JSON parsing
        include_reasoning: false,
      });
    } catch (groqErr) {
      // ADDED: catch the Groq API call itself separately (bad key, rate
      // limit, network) so logs make clear whether the failure is at the
      // Groq call or later at JSON parsing
      console.error(
        "[checkDuplicateWithAI] Groq API call failed:",
        groqErr instanceof Error ? groqErr.message : groqErr,
      );
      return defaultResult;
    }

    const rawText = response.choices[0]?.message?.content ?? "";
    console.log("[checkDuplicateWithAI] Groq raw response:", rawText);

    const parsed = extractJson<{
      comparisons: AIComparison[];
      isDuplicate: boolean;
      topMatchId: string;
      topMatchScore: number;
    }>(rawText);

    if (!parsed) {
      console.warn(
        "[checkDuplicateWithAI] Could not extract JSON from Groq response, treating as no-duplicate",
      );
      return defaultResult;
    }

    console.log(
      `[checkDuplicateWithAI] Parsed result: topMatchId=${parsed.topMatchId} topMatchScore=${parsed.topMatchScore} comparisons=${parsed.comparisons?.length ?? 0}`,
    );

    if (parsed.topMatchScore >= 70) {
      // Guard against LLM hallucination: only trust topMatchId if it's
      // actually one of the candidate reports we sent. Otherwise a
      // hallucinated UUID would fail the FK constraint on `reports`
      // (matched_report_id) and silently break the whole verification
      // update, or worse, point to a totally unrelated report.
      const validMatch = nearbyReports.find((r) => r.id === parsed.topMatchId);

      if (!validMatch) {
        console.warn(
          `[checkDuplicateWithAI] AI returned topMatchId="${parsed.topMatchId}" which is not in the candidate list — ignoring, treating as no-duplicate`,
          { candidateIds: nearbyReports.map((r) => r.id) },
        );
        return defaultResult;
      }

      const reasoning =
        parsed.comparisons?.find(
          (c: AIComparison) => c.reportId === parsed.topMatchId,
        )?.reasoning ?? "High similarity detected";

      console.log(
        `[checkDuplicateWithAI] DUPLICATE confirmed: matchedReportId=${parsed.topMatchId} score=${parsed.topMatchScore} reason="${reasoning}"`,
      );

      return {
        isDuplicate: true,
        similarityScore: parsed.topMatchScore,
        matchedReportId: parsed.topMatchId,
        reasoning,
      };
    }

    console.log(
      `[checkDuplicateWithAI] topMatchScore=${parsed.topMatchScore} below threshold (70), not a duplicate`,
    );

    return defaultResult;
  } catch (err) {
    console.error(
      "[checkDuplicateWithAI] Unexpected error:",
      err instanceof Error ? err.message : err,
    );
    return defaultResult;
  }
}
