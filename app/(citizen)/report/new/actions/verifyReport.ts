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

import Groq from "groq-sdk";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { createAdminClient } from "@/lib/supabase/admin";
import type { TablesUpdate } from "@/types/database.types";
import * as exifr from "exifr";
import { checkDuplicateWithAI } from "./duplicate";
import { detectCategoryAction } from "./detectCategory";
import { extractJson } from "@/lib/groq-json";
import { sendPushToUser } from "@/lib/push/send";

// Define the shape of data we update in the reports table
type ReportUpdateData = TablesUpdate<"reports"> & {
  status: NonNullable<TablesUpdate<"reports">["status"]>;
  ai_verified: boolean;
  ai_confidence_score: number;
  ai_verdict: string;
  ai_checked_at: string;
  matched_report_id?: string | null;
};

// Define the shape of data we update in the report_media table
type MediaUpdateData = TablesUpdate<"report_media">;

// Initialize Groq client for text verification
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY! });

// Initialize Gemini client for image verification
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

const TEXT_VERIFY_MAX_TOKENS = 400;
const TEXT_VERIFY_MAX_RETRIES = 2;

// Map each report category to the correct government department type
const categoryToDept: Record<
  string,
  NonNullable<TablesUpdate<"departments">["type"]>
> = {
  murder: "police",
  robbery: "police",
  theft: "police",
  rape: "police",
  assault: "police",
  threat: "police",
  kidnapping: "police",
  fraud: "police",
  drug: "police",
  vandalism: "police",
  crime_other: "police",
  road_damage: "urban_local",
  traffic_light: "urban_local",
  street_light: "urban_local",
  footpath: "urban_local",
  bridge_damage: "urban_local",
  drainage: "urban_local",
  garbage: "urban_local",
  public_property: "urban_local",
  water_supply: "urban_local",
  gas_supply: "urban_local",
  urban_other: "urban_local",
  air_pollution: "urban_local",
  water_pollution: "urban_local",
  noise_pollution: "urban_local",
  tree_cutting: "urban_local",
  environment_other: "urban_local",
  power_outage: "urban_local",
  power_other: "urban_local",
  fire: "fire_service",
  flood: "fire_service",
  accident: "fire_service",
  building_collapse: "fire_service",
  gas_leak: "fire_service",
  emergency_other: "fire_service",
  health_hazard: "health",
  epidemic: "health",
  hospital_issue: "health",
  health_other: "health",
  other: "urban_local",
};

// ✅ Input params needed to verify a report
// NOTE: category is intentionally absent — AI detects it automatically
interface VerifyParams {
  reportId: string;
  citizenId: string;
  title: string;
  description: string;
  district: string | null;
  upazila: string | null;
  division: string | null;
  latitude: number;
  longitude: number;
  address?: string | null;
}

// Shape of the result after checking one image
interface ImageVerifyResult {
  isReal: boolean;
  isRelevant: boolean;
  isAppropriate: boolean;
  confidence: number;
  reason: string;
  flags: string[];
}

// Shape of the metadata analysis result
interface MetadataResult {
  hasExif: boolean;
  hasGPS: boolean;
  suspiciousMetadata: boolean;
  flags: string[];
}

interface TextVerifyResult {
  is_genuine: boolean;
  confidence_score: number;
  verdict: string;
}

const TEXT_VERIFY_UNAVAILABLE: TextVerifyResult = {
  is_genuine: false,
  confidence_score: 0,
  verdict: "__TEXT_VERIFY_UNAVAILABLE__",
};

// ─────────────────────────────────────────────
// STEP A: Check image metadata (EXIF) for edit clues
// ─────────────────────────────────────────────
async function analyzeImageMetadata(
  imageBuffer: ArrayBuffer,
): Promise<MetadataResult> {
  try {
    // Convert raw bytes into a Node.js Buffer so exifr can read it
    const buffer = Buffer.from(imageBuffer);

    // Try to parse EXIF, GPS, and TIFF metadata from the image
    const exif = await exifr.parse(buffer, {
      tiff: true,
      gps: true,
      exif: true,
    });

    // No EXIF is only a SOFT signal. Many honest photos have none: images that
    // came through WhatsApp/Messenger, screenshots, and phones/browsers that
    // strip metadata for privacy. We record the "no_exif_data" flag (admins can
    // see it) and cap the confidence later, but we do NOT mark the image as
    // suspicious — Gemini's visual analysis still decides real vs. fake.
    if (!exif) {
      return {
        hasExif: false,
        hasGPS: false,
        suspiciousMetadata: false,
        flags: ["no_exif_data"],
      };
    }

    const flags: string[] = [];

    // Check if any known editing software left its name in the metadata
    const software = exif.Software?.toLowerCase() ?? "";
    if (
      software.includes("photoshop") ||
      software.includes("gimp") ||
      software.includes("lightroom") ||
      software.includes("canva")
    ) {
      flags.push("edited_with_software");
    }

    // Check if the file was modified long after it was originally taken
    const dateOriginal = exif.DateTimeOriginal;
    const dateModified = exif.DateTime;
    if (dateOriginal && dateModified) {
      // Calculate difference in minutes between original capture and last modification
      const diffMinutes =
        Math.abs(
          new Date(dateModified).getTime() - new Date(dateOriginal).getTime(),
        ) /
        (1000 * 60);

      // More than 60 minutes gap is suspicious
      if (diffMinutes > 60) {
        flags.push("date_modified_after_capture");
      }
    }

    return {
      hasExif: true,
      hasGPS: !!(exif.latitude && exif.longitude),
      suspiciousMetadata: flags.length > 0,
      flags,
    };
  } catch {
    // If EXIF parsing crashes, return a neutral result so we don't block valid reports
    return {
      hasExif: false,
      hasGPS: false,
      suspiciousMetadata: false,
      flags: [],
    };
  }
}

// ─────────────────────────────────────────────
// STEP B: Send image to Gemini for deepfake + relevance check
// ─────────────────────────────────────────────
async function verifyImageWithGemini(
  imageUrl: string,
  category: string,
): Promise<ImageVerifyResult> {
  const defaultPass: ImageVerifyResult = {
    isReal: true,
    isRelevant: true,
    isAppropriate: true,
    confidence: 60,
    reason: "Image verification unavailable, default pass",
    flags: [],
  };

  try {
    const res = await fetch(imageUrl);
    if (!res.ok) {
      console.error(
        `[Gemini] Image fetch failed: ${res.status} ${res.statusText} for ${imageUrl}`,
      );
      throw new Error(`Image fetch failed: ${res.status}`);
    }

    const buffer = await res.arrayBuffer();
    const base64 = Buffer.from(buffer).toString("base64");
    const mimeType = (res.headers.get("content-type") ?? "image/jpeg") as
      | "image/jpeg"
      | "image/png"
      | "image/webp"
      | "image/gif";

    const metadata = await analyzeImageMetadata(buffer);
    console.log("Metadata analysis result:", metadata);

    const model = genAI.getGenerativeModel({ model: "gemini-3.6-flash" });

    const result = await model.generateContent([
      { inlineData: { mimeType, data: base64 } },
      {
        text: `You are an expert AI image forensics analyst verifying citizen reports from Bangladesh.

Report category: ${category}
Metadata findings: ${JSON.stringify(metadata)}

Perform deep analysis on all four areas below:

1. DEEPFAKE / MANIPULATION DETECTION:
   - Look for unnatural blurring around edges or objects
   - Check for inconsistent lighting or shadows across the image
   - Detect copy-paste artifacts or cloning (repeated textures)
   - Identify AI-generated textures (skin too smooth, repeating patterns in background)
   - Check if faces or objects look morphed, distorted, or pasted in

2. AUTHENTICITY CHECK:
   - Does the scene look genuinely captured or does it feel staged?
   - Are there compression artifacts typical of a real phone camera photo?
   - Does image quality and noise level match expected phone camera output from Bangladesh?

3. RELEVANCE CHECK:
   - Is the image clearly showing a "${category}" issue?
   - Could this image have been taken from the internet or a different country/context?

4. APPROPRIATENESS:
   - No graphic violence, nudity, or offensive content?

Possible flags you can use:
"ai_generated", "photoshopped", "cloned_region", "lighting_inconsistency",
"irrelevant", "inappropriate", "staged", "wrong_location", "internet_image"

Respond in strict JSON only, no extra text:
{
  "isReal": true,
  "isRelevant": true,
  "isAppropriate": true,
  "confidence": 85,
  "reason": "brief one sentence explanation",
  "flags": [],
  "manipulationScore": 10
}

manipulationScore scale: 0 = definitely real, 100 = definitely fake/manipulated`,
      },
    ]);

    // Safety block can return empty candidates — check before calling .text()
    const candidates = result.response.candidates;
    if (!candidates || candidates.length === 0) {
      console.error(
        "[Gemini] No candidates returned — likely safety block",
        result.response.promptFeedback,
      );
      return {
        isReal: false,
        isRelevant: false,
        isAppropriate: false,
        confidence: 40,
        reason: "Image could not be verified (content blocked or unreadable)",
        flags: ["verification_failed"],
      };
    }

    const rawText = result.response.text();
    console.log("[Gemini] Raw response:", rawText);

    const text = rawText.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(text);

    const allFlags = [
      ...new Set([
        ...(Array.isArray(parsed.flags) ? (parsed.flags as string[]) : []),
        ...metadata.flags,
      ]),
    ];

    const manipulationScore = Number(parsed.manipulationScore) || 0;

    const isReal =
      Boolean(parsed.isReal) &&
      manipulationScore < 60 &&
      !metadata.suspiciousMetadata;

    let confidence = Number(parsed.confidence) || 70;
    if (metadata.suspiciousMetadata) confidence = Math.min(confidence, 50);
    // Missing EXIF lowers trust a little but never fails the image by itself.
    if (!metadata.hasExif) confidence = Math.min(confidence, 65);
    if (manipulationScore > 40) confidence = Math.min(confidence, 45);

    return {
      isReal,
      isRelevant: Boolean(parsed.isRelevant),
      isAppropriate: Boolean(parsed.isAppropriate),
      confidence,
      reason:
        manipulationScore > 60
          ? `Possible manipulation detected (score: ${manipulationScore}). ${String(parsed.reason)}`
          : String(parsed.reason),
      flags: allFlags,
    };
  } catch (e) {
    console.error(
      "[Gemini] Image verify error:",
      e instanceof Error ? e.message : e,
    );
    return {
      isReal: false,
      isRelevant: false,
      isAppropriate: false,
      confidence: 30,
      reason: `Verification failed, needs manual review: ${e instanceof Error ? e.message : "unknown error"}`,
      flags: ["verification_error"],
    };
  }
}

async function verifyTextWithGroq(prompt: string): Promise<TextVerifyResult> {
  for (let attempt = 1; attempt <= TEXT_VERIFY_MAX_RETRIES; attempt++) {
    try {
      const response = await groq.chat.completions.create({
        model: "openai/gpt-oss-120b",
        messages: [{ role: "user", content: prompt }],
        max_tokens: TEXT_VERIFY_MAX_TOKENS,
        temperature: 0.1,
        include_reasoning: false,
      });

      const choice = response.choices[0];
      const text = choice?.message?.content ?? "";
      const truncated = choice?.finish_reason === "length";

      console.log(`Groq raw response (attempt ${attempt}):`, text);
      if (truncated) {
        console.warn(
          `⚠️ [verifyReport] Groq text-verify truncated on attempt ${attempt}/${TEXT_VERIFY_MAX_RETRIES}`,
        );
      }

      const parsed = extractJson<{
        is_genuine?: boolean;
        confidence_score?: number;
        verdict?: string;
      }>(text);

      if (!parsed) {
        console.warn(
          `[verifyReport] Could not extract JSON (attempt ${attempt}/${TEXT_VERIFY_MAX_RETRIES})`,
        );
        continue;
      }

      return {
        is_genuine: Boolean(parsed.is_genuine),
        confidence_score: Number(parsed.confidence_score) || 70,
        verdict: String(parsed.verdict) || "Verification complete",
      };
    } catch (err) {
      console.error(
        `[verifyReport] Groq call failed (attempt ${attempt}/${TEXT_VERIFY_MAX_RETRIES}):`,
        err instanceof Error ? err.message : err,
      );
    }
  }
  return TEXT_VERIFY_UNAVAILABLE;
}

// ─────────────────────────────────────────────
// HELPER: Find the best department for a category + location
// Order: same district -> same division -> any active dept of that type.
// ─────────────────────────────────────────────
async function findDepartment(
  supabase: Awaited<ReturnType<typeof createAdminClient>>,
  deptType: NonNullable<TablesUpdate<"departments">["type"]>,
  district: string | null,
  division: string | null,
): Promise<{ id: string } | null> {
  let dept: { id: string } | null = null;

  if (district) {
    const { data } = await supabase
      .from("departments")
      .select("id")
      .eq("type", deptType)
      .eq("is_active", true)
      .eq("district", district)
      .limit(1)
      .maybeSingle();
    dept = data;
  }

  if (!dept && division) {
    const { data } = await supabase
      .from("departments")
      .select("id")
      .eq("type", deptType)
      .eq("is_active", true)
      .eq("division", division)
      .limit(1)
      .maybeSingle();
    dept = data;
  }

  if (!dept) {
    console.warn(
      `[verifyReport] No department found matching district="${district}" or division="${division}" for type="${deptType}", falling back to any active department of this type`,
    );
    const { data } = await supabase
      .from("departments")
      .select("id")
      .eq("type", deptType)
      .eq("is_active", true)
      .limit(1)
      .maybeSingle();
    dept = data;
  }

  return dept;
}

// ─────────────────────────────────────────────
// MAIN FUNCTION: Verify a full report (text + images)
// ─────────────────────────────────────────────
export async function verifyReportAction(params: VerifyParams) {
  console.log("AI verification started for report:", params.reportId);

  const {
    reportId,
    citizenId,
    title,
    description,
    district,
    upazila,
    division,
    address,
  } = params;

  try {
    // Create a Supabase server client for DB operations
    const supabase = await createAdminClient();

    // ── STEP 0: Detect category automatically with AI ──
    console.log("Detecting category with AI...");
    const { category: detectedCategory } = await detectCategoryAction(
      title,
      description,
    );
    console.log("Category detected:", detectedCategory);

    // Department lookup only needs the category + location, so start it NOW
    // and let it run while the AI steps are in flight. It is awaited in STEP 3.
    // The noop .catch() avoids an unhandled-rejection warning if we never
    // reach STEP 3; a real failure still throws when awaited below.
    const deptType = categoryToDept[detectedCategory] ?? "urban_local";
    const deptPromise = findDepartment(supabase, deptType, district, division);
    deptPromise.catch(() => {});

    // ── STEP 1: Verify report text using Groq (Llama 70B) ──
    const prompt = `You are verifying a government citizen issue report from Bangladesh.

Report details:
- Title: ${title}
- Description: ${description}
- Category: ${detectedCategory}
- District: ${district ?? "Unknown"}

Your tasks:
1. Determine if the report is genuine and describes a real civic issue
2. Reject spam, test submissions, fake, or completely meaningless reports
3. Give a confidence score between 0 and 100

Respond in strict JSON format only, no extra text:
{"is_genuine": true, "confidence_score": 85, "verdict": "Report appears to be genuine"}`;

    // Duplicate check only needs the category, so start it NOW and let it run
    // while the text-verification LLM call is in flight (they were sequential).
    // The noop .catch() only prevents an unhandled-rejection warning when we
    // never await it (text rejected); a real failure still throws below.
    const duplicatePromise = checkDuplicateWithAI({
      reportId,
      title,
      description,
      category: detectedCategory,
      address,
      district,
      upazila,
    });
    duplicatePromise.catch(() => {});

    const textResult = await verifyTextWithGroq(prompt);

    const textVerifyUnavailable =
      textResult.verdict === TEXT_VERIFY_UNAVAILABLE.verdict;

    const aiResult: TextVerifyResult = textVerifyUnavailable
      ? {
          is_genuine: false,
          confidence_score: 0,
          verdict:
            "Automated text verification unavailable after retries — flagged for manual admin review",
        }
      : textResult;

    console.log("Text verification result:", aiResult);

    // citizen click through to see which report their submission matched.
    let matchedReportId: string | null = null;

    if (aiResult.is_genuine && !textVerifyUnavailable) {
      const duplicateCheck = await duplicatePromise;

      console.log("Duplicate check result:", duplicateCheck);

      if (duplicateCheck.isDuplicate) {
        aiResult.is_genuine = false;
        aiResult.confidence_score = 20;
        aiResult.verdict = `Duplicate report detected (${duplicateCheck.similarityScore}% match): ${duplicateCheck.reasoning}`;
        matchedReportId = duplicateCheck.matchedReportId;
      }
    }

    // ── STEP 2: Verify images only if text passed ──
    if (aiResult.is_genuine && !textVerifyUnavailable) {
      // Fetch all images attached to this report from the database
      const { data: mediaFiles } = await supabase
        .from("report_media")
        .select("id, public_url, media_type")
        .eq("report_id", reportId)
        .eq("media_type", "image");

      if (mediaFiles && mediaFiles.length > 0) {
        console.log(`Verifying ${mediaFiles.length} image(s) with Gemini...`);

        // Collect failure reasons from all images
        const failedReasons: string[] = [];

        // All images are checked IN PARALLEL (was a sequential for-loop, so
        // N images took N x the time of one).
        const checked = await Promise.all(
          mediaFiles.map(async (media) => {
            // Run deepfake + relevance check for this image
            const imgResult = await verifyImageWithGemini(
              media.public_url,
              detectedCategory,
            );
            console.log("Image verification result:", imgResult);

            // Image passes only if it is real, relevant, and appropriate
            const passed =
              imgResult.isReal &&
              imgResult.isRelevant &&
              imgResult.isAppropriate;

            // Save per-image AI results back to the database
            const mediaUpdate: MediaUpdateData = {
              ai_verified: passed,
              ai_confidence: imgResult.confidence,
              ai_flags: imgResult.flags.length > 0 ? imgResult.flags : null,
            };

            await supabase
              .from("report_media")
              .update(mediaUpdate)
              .eq("id", media.id);

            return { imgResult, passed };
          }),
        );

        for (const { imgResult, passed } of checked) {
          if (!passed) {
            // Collect this image's failure reason and pull down the overall confidence score
            failedReasons.push(imgResult.reason);
            aiResult.confidence_score = Math.min(
              aiResult.confidence_score,
              imgResult.confidence,
            );
          }
        }

        // If any image failed, mark the whole report as not genuine
        if (failedReasons.length > 0) {
          aiResult.is_genuine = false;
          aiResult.verdict = `Image verification failed: ${failedReasons.join(" | ")}`;
          console.log("Report rejected due to image issues:", aiResult.verdict);
        } else {
          console.log("All images passed verification");
        }
      } else {
        // No images attached — skip image step
        console.log("No images found for this report, skipping image check");
      }
    }

    // ── STEP 3: Department (lookup already started right after STEP 0) ──
    const dept = await deptPromise;

    console.log("Matched department:", dept);

    // ── STEP 4: Update the report row with AI results ──
    const status: ReportUpdateData["status"] = textVerifyUnavailable
      ? "pending"
      : aiResult.is_genuine
        ? "ai_verified"
        : "ai_rejected";

    const updateData: ReportUpdateData = {
      ai_verified: !textVerifyUnavailable && aiResult.is_genuine,
      ai_confidence_score: aiResult.confidence_score,
      ai_verdict: aiResult.verdict,
      ai_checked_at: new Date().toISOString(),
      sub_category: detectedCategory,
      status,
      matched_report_id: matchedReportId,
    };

    // If report passed and a department was found, assign it immediately
    if (!textVerifyUnavailable && aiResult.is_genuine && dept) {
      updateData.assigned_dept_id = dept.id;
      updateData.assigned_at = new Date().toISOString();
      updateData.status = "assigned";
    }

    const { error: updateError } = await supabase
      .from("reports")
      .update(updateData)
      .eq("id", reportId);

    if (updateError) {
      console.error("Failed to update report:", updateError);
    }

    // ── STEP 5: Notify the citizen about their report status ──
    // First get the citizen's user ID from the report

    const notifTitle = textVerifyUnavailable
      ? "Report Received — Under Review ⏳"
      : aiResult.is_genuine
        ? "Report Verified ✅"
        : "Report Rejected ❌";

    // Send in-app notification
    const { error: notifError } = await supabase.from("notifications").insert({
      user_id: citizenId,
      type: aiResult.is_genuine ? "report_verified" : "report_updated",
      title: notifTitle,
      body: aiResult.verdict,
      report_id: reportId,
    });

    if (notifError) {
      console.error(
        "[verifyReport] Failed to insert citizen notification:",
        notifError.message,
      );
    }

    if (!notifError) {
      await sendPushToUser(citizenId, {
        title: notifTitle,
        body: aiResult.verdict,
        url: `/report/${reportId}`,
      });
    }

    return { success: true, result: aiResult };
  } catch (error) {
    // Catch any unexpected errors so the app does not crash.
    // Also flag the report for manual admin review instead of leaving it
    // stuck at "pending" forever with no way for anyone to see it.
    console.error("Unexpected error in AI verification:", error);
    try {
      const supabase = await createAdminClient();
      await supabase
        .from("reports")
        .update({
          status: "ai_rejected",
          ai_verified: false,
          ai_confidence_score: 0,
          ai_verdict: `Verification failed unexpectedly: ${
            error instanceof Error ? error.message : "unknown error"
          }. Needs manual review.`,
          ai_checked_at: new Date().toISOString(),
        })
        .eq("id", reportId);
    } catch (fallbackError) {
      console.error(
        "[verifyReport] Failed to flag report for manual review:",
        fallbackError,
      );
    }
    return { success: false };
  }
}
