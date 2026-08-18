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
  category: string;
  radiusKm?: number;
}) {
  const supabase = await createClient();
  const radius = params.radiusKm ?? 0.5;

  try {
    const { data: allReports, error } = await supabase
      .from("reports")
      .select("id, title, description, latitude, longitude, created_at")

      .eq("sub_category", params.category)
      .eq("status", "ai_verified")
      .gt(
        "created_at",
        new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      );

    if (error || !allReports) return [];

    return allReports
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
        createdAt: r.created_at,
        distanceKm: calculateDistance(
          params.latitude,
          params.longitude,
          r.latitude!,
          r.longitude!,
        ),
      }));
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

  try {
    const { data: allReports } = await supabase
      .from("reports")
      .select("id, title, description, latitude, longitude, created_at")
      .eq("sub_category", params.category)
      .eq("status", "ai_verified")
      .neq("id", params.reportId)
      .gt(
        "created_at",
        new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      );

    if (!allReports || allReports.length === 0) return defaultResult;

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

    if (nearbyReports.length === 0) return defaultResult;

    console.log(
      `Found ${nearbyReports.length} nearby reports, sending to Groq...`,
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

    const response = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 600,
      temperature: 0.1,
      // Keep GPT-OSS's internal reasoning out of message.content so it
      // doesn't break JSON parsing
      include_reasoning: false,
    });

    const rawText = response.choices[0]?.message?.content ?? "";
    console.log("Groq duplicate check response:", rawText);

    const parsed = extractJson<{
      comparisons: AIComparison[];
      isDuplicate: boolean;
      topMatchId: string;
      topMatchScore: number;
    }>(rawText);

    if (!parsed) {
      console.warn(
        "[checkDuplicateWithAI] Could not extract JSON from response",
      );
      return defaultResult;
    }

    if (parsed.topMatchScore >= 70) {
      return {
        isDuplicate: true,
        similarityScore: parsed.topMatchScore,
        matchedReportId: parsed.topMatchId,
        reasoning:
          parsed.comparisons.find(
            (c: AIComparison) => c.reportId === parsed.topMatchId,
          )?.reasoning ?? "High similarity detected",
      };
    }

    return defaultResult;
  } catch (err) {
    console.error("checkDuplicateWithAI error:", err);
    return defaultResult;
  }
}
