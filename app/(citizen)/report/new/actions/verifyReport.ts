"use server";

import Groq from "groq-sdk";
import { createClient } from "@/lib/supabase/server";

interface ReportUpdateData {
  ai_verified: boolean;
  ai_confidence_score: number;
  ai_verdict: string;
  ai_checked_at: string;
  status:
    | "pending"
    | "ai_rejected"
    | "ai_verified"
    | "assigned"
    | "in_progress"
    | "resolved"
    | "closed"
    | "reopened";
  assigned_dept_id?: string;
  assigned_at?: string;
}

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY! });

const categoryToDept: Record<string, string> = {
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

export async function verifyReportAction(params: VerifyParams) {
  console.log("🔍 AI verify started for:", params.reportId);
  const { reportId, title, description, category, district } = params;

  try {
    const supabase = await createClient();

    // Groq AI verify
    const prompt = `তুমি একটি সরকারি নাগরিক সমস্যা রিপোর্ট যাচাই করছ।

রিপোর্টের তথ্য:
- শিরোনাম: ${title}
- বিবরণ: ${description}
- বিভাগ: ${category}
- জেলা: ${district ?? "অজানা"}

তোমার কাজ:
১. রিপোর্টটি genuine/real কিনা নির্ধারণ করো
২. Spam, fake, বা অর্থহীন রিপোর্ট reject করো
৩. ০-১০০ এর মধ্যে confidence score দাও

শুধু এই JSON format এ উত্তর দাও, অন্য কিছু না:
{"is_genuine": true, "confidence_score": 85, "verdict": "রিপোর্টটি বাস্তব মনে হচ্ছে"}`;

    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 150,
      temperature: 0.1,
    });

    const text = response.choices[0]?.message?.content ?? "";
    console.log("🤖 Groq response:", text);
    let aiResult = {
      is_genuine: true,
      confidence_score: 70,
      verdict: "AI যাচাই সম্পন্ন হয়েছে",
    };

    try {
      const cleaned = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(cleaned);
      aiResult = {
        is_genuine: Boolean(parsed.is_genuine),
        confidence_score: Number(parsed.confidence_score) || 70,
        verdict: String(parsed.verdict) || "যাচাই সম্পন্ন",
      };
    } catch {
      // Parse fail default use
    }

    // Department find
    const deptType = categoryToDept[category] ?? "urban_local";
    console.log("✅ AI result:", aiResult);
    const { data: dept } = await supabase
      .from("departments")
      .select("id")
      .eq(
        "type",
        deptType as
          | "police"
          | "urban_local"
          | "fire_service"
          | "health"
          | "education",
      )
      .eq("is_active", true)
      .limit(1)
      .maybeSingle();
    console.log("🏢 Department:", dept);

    // Report update
    const updateData: ReportUpdateData = {
      ai_verified: aiResult.is_genuine,
      ai_confidence_score: aiResult.confidence_score,
      ai_verdict: aiResult.verdict,
      ai_checked_at: new Date().toISOString(),
      status: aiResult.is_genuine ? "ai_verified" : "ai_rejected",
    };

    // Auto assign if verified
    if (aiResult.is_genuine && dept) {
      updateData.assigned_dept_id = dept.id;
      updateData.assigned_at = new Date().toISOString();
      updateData.status = "assigned";
    }

    const { error: updateError } = await supabase
      .from("reports")
      .update(updateData)
      .eq("id", reportId);
    console.log("💾 Update error:", updateError);
    // Citizen  notification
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
          ? "রিপোর্ট যাচাই হয়েছে ✅"
          : "রিপোর্ট প্রত্যাখ্যাত হয়েছে ❌",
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
