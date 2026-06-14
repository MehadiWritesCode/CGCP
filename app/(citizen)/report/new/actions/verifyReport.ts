"use server";

import Groq from "groq-sdk";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { createClient } from "@/lib/supabase/server";
import type { TablesUpdate } from "@/types/database.types";

type ReportUpdateData = TablesUpdate<"reports"> & {
  status: NonNullable<TablesUpdate<"reports">["status"]>;
  ai_verified: boolean;
  ai_confidence_score: number;
  ai_verdict: string;
  ai_checked_at: string;
};

type MediaUpdateData = TablesUpdate<"report_media">;

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY! });
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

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

interface VerifyParams {
  reportId: string;
  title: string;
  description: string;
  category: string;
  district: string | null;
}

interface ImageVerifyResult {
  isReal: boolean;
  isRelevant: boolean;
  isAppropriate: boolean;
  confidence: number;
  reason: string;
  flags: string[];
}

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
    if (!res.ok) throw new Error(`Image fetch failed: ${res.status}`);

    const buffer = await res.arrayBuffer();
    const base64 = Buffer.from(buffer).toString("base64");
    const mimeType = (res.headers.get("content-type") ?? "image/jpeg") as
      | "image/jpeg"
      | "image/png"
      | "image/webp"
      | "image/gif";

    const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

    const result = await model.generateContent([
      { inlineData: { mimeType, data: base64 } },
      {
        text: `You are an AI image verifier. This image is part of a citizen issue report from Bangladesh.

Report category: ${category}

Verify the following:
1. Is the image real or AI-generated/digitally manipulated/fake?
2. Is the image relevant to the "${category}" issue?
3. Does the image contain any inappropriate or objectionable content?
4. If any issues are found, mention them in flags (e.g. "ai_generated", "irrelevant", "inappropriate")

Respond in JSON format only, nothing else:
{"isReal": true, "isRelevant": true, "isAppropriate": true, "confidence": 85, "reason": "brief reason", "flags": []}`,
      },
    ]);

    const text = result.response
      .text()
      .replace(/```json|```/g, "")
      .trim();
    const parsed = JSON.parse(text);

    return {
      isReal: Boolean(parsed.isReal),
      isRelevant: Boolean(parsed.isRelevant),
      isAppropriate: Boolean(parsed.isAppropriate),
      confidence: Number(parsed.confidence) || 70,
      reason: String(parsed.reason) || "Verification complete",
      flags: Array.isArray(parsed.flags) ? (parsed.flags as string[]) : [],
    };
  } catch (e) {
    console.error("Gemini image verify error:", e);
    return defaultPass;
  }
}

export async function verifyReportAction(params: VerifyParams) {
  console.log("AI verify started for:", params.reportId);
  const { reportId, title, description, category, district } = params;

  try {
    const supabase = await createClient();

    // Step 1: Text verification via Groq
    const prompt = `You are verifying a government citizen issue report.

Report details:
- Title: ${title}
- Description: ${description}
- Category: ${category}
- District: ${district ?? "Unknown"}

Your tasks:
1. Determine if the report is genuine/real
2. Reject spam, fake, or meaningless reports
3. Give a confidence score between 0-100

Respond in this JSON format only, nothing else:
{"is_genuine": true, "confidence_score": 85, "verdict": "Report appears to be genuine"}`;

    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 150,
      temperature: 0.1,
    });

    const text = response.choices[0]?.message?.content ?? "";
    console.log("Groq response:", text);

    let aiResult = {
      is_genuine: true,
      confidence_score: 70,
      verdict: "AI verification complete",
    };

    try {
      const cleaned = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      aiResult = {
        is_genuine: Boolean(parsed.is_genuine),
        confidence_score: Number(parsed.confidence_score) || 70,
        verdict: String(parsed.verdict) || "Verification complete",
      };
    } catch {
      // Use defaults on parse failure
    }

    console.log("Groq text result:", aiResult);

    // Step 2: Image verification via Gemini (only if text passed)
    if (aiResult.is_genuine) {
      const { data: mediaFiles } = await supabase
        .from("report_media")
        .select("id, public_url, media_type")
        .eq("report_id", reportId)
        .eq("media_type", "image");

      if (mediaFiles && mediaFiles.length > 0) {
        console.log(`Verifying ${mediaFiles.length} image(s) with Gemini...`);

        const failedReasons: string[] = [];

        for (const media of mediaFiles) {
          const imgResult = await verifyImageWithGemini(
            media.public_url,
            category,
          );
          console.log("Image result:", imgResult);

          const passed =
            imgResult.isReal && imgResult.isRelevant && imgResult.isAppropriate;

          const mediaUpdate: MediaUpdateData = {
            ai_verified: passed,
            ai_confidence: imgResult.confidence,
            ai_flags: imgResult.flags.length > 0 ? imgResult.flags : null,
          };

          await supabase
            .from("report_media")
            .update(mediaUpdate)
            .eq("id", media.id);

          if (!passed) {
            failedReasons.push(imgResult.reason);
            aiResult.confidence_score = Math.min(
              aiResult.confidence_score,
              imgResult.confidence,
            );
          }
        }

        if (failedReasons.length > 0) {
          aiResult.is_genuine = false;
          aiResult.verdict = `Image verification failed: ${failedReasons.join(" | ")}`;
          console.log("Image verification failed:", aiResult.verdict);
        } else {
          console.log("All images verified successfully");
        }
      } else {
        console.log("No images found for this report");
      }
    }

    // Step 3: Find department
    const deptType = categoryToDept[category] ?? "urban_local";

    const { data: dept } = await supabase
      .from("departments")
      .select("id")
      .eq("type", deptType)
      .eq("is_active", true)
      .limit(1)
      .maybeSingle();

    console.log("Department:", dept);

    // Step 4: Update report
    const updateData: ReportUpdateData = {
      ai_verified: aiResult.is_genuine,
      ai_confidence_score: aiResult.confidence_score,
      ai_verdict: aiResult.verdict,
      ai_checked_at: new Date().toISOString(),
      status: aiResult.is_genuine ? "ai_verified" : "ai_rejected",
    };

    if (aiResult.is_genuine && dept) {
      updateData.assigned_dept_id = dept.id;
      updateData.assigned_at = new Date().toISOString();
      updateData.status = "assigned";
    }

    const { error: updateError } = await supabase
      .from("reports")
      .update(updateData)
      .eq("id", reportId);

    console.log("Update error:", updateError);

    // Step 5: Send citizen notification
    const { data: report } = await supabase
      .from("reports")
      .select("citizen_id")
      .eq("id", reportId)
      .single();

    if (report) {
      await supabase.from("notifications").insert({
        user_id: report.citizen_id,
        type: aiResult.is_genuine ? "report_verified" : "report_updated",
        title: aiResult.is_genuine
          ? "Report Verified ✅"
          : "Report Rejected ❌",
        body: aiResult.verdict,
        report_id: reportId,
      });
    }

    return { success: true, result: aiResult };
  } catch (error) {
    console.error("AI verify error:", error);
    return { success: false };
  }
}
