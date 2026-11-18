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
import { extractJson } from "@/lib/groq-json";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY! });

// All valid sub_category values from the database enum
const VALID_CATEGORIES = [
  // Crime
  "murder",
  "robbery",
  "theft",
  "rape",
  "assault",
  "threat",
  "kidnapping",
  "fraud",
  "drug",
  "vandalism",
  "crime_other",
  // Urban
  "road_damage",
  "traffic_light",
  "street_light",
  "footpath",
  "bridge_damage",
  "drainage",
  "garbage",
  "public_property",
  "water_supply",
  "gas_supply",
  "urban_other",
  // Emergency
  "fire",
  "flood",
  "accident",
  "building_collapse",
  "gas_leak",
  "emergency_other",
  // Health
  "health_hazard",
  "epidemic",
  "hospital_issue",
  "health_other",
  // Environment
  "air_pollution",
  "water_pollution",
  "noise_pollution",
  "tree_cutting",
  "environment_other",
  // Power
  "power_outage",
  "power_other",
  // Other
  "other",
] as const;

export type DetectedCategory = (typeof VALID_CATEGORIES)[number];

export interface CategoryDetectionResult {
  category: DetectedCategory;
  confidence: number;
  reasoning: string;
}

export async function detectCategoryAction(
  title: string,
  description: string,
): Promise<CategoryDetectionResult> {
  const fallback: CategoryDetectionResult = {
    category: "other",
    confidence: 30,
    reasoning: "Could not detect category, defaulted to other",
  };

  try {
    const prompt = `You are an AI classifier for citizen issue reports from Bangladesh. The report is in Bengali, but you MUST respond with English category names.

Report (in Bengali):
- Title: ${title}
- Description: ${description}

Allowed category values — the "category" field in your JSON response must be EXACTLY one of these lowercase_underscore codes, with NO group name and NO prefix attached:
murder, robbery, theft, rape, assault, threat, kidnapping, fraud, drug, vandalism, crime_other, road_damage, traffic_light, street_light, footpath, bridge_damage, drainage, garbage, public_property, water_supply, gas_supply, urban_other, fire, flood, accident, building_collapse, gas_leak, emergency_other, health_hazard, epidemic, hospital_issue, health_other, air_pollution, water_pollution, noise_pollution, tree_cutting, environment_other, power_outage, power_other, other

⚠️ CRITICAL: The "category" value must be exactly one of the codes above, written exactly as shown (e.g. "murder", NOT "Crime: murder" or "Crime/murder"). Never prefix it with a group name.

Pick the MOST SPECIFIC matching category. Use "other" only if nothing fits.
Keep "reasoning" to a single short sentence (max 15 words) so the response stays short.
Respond ONLY in valid JSON, no markdown, no extra text:
{"category": "road_damage", "confidence": 90, "reasoning": "Brief explanation"}`;

    const response = await groq.chat.completions.create({
      model: "openai/gpt-oss-120b",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 300,
      temperature: 0.1,
      // Keep GPT-OSS's internal reasoning out of message.content so it
      // doesn't break JSON parsing
      include_reasoning: false,
    });

    const raw = response.choices[0]?.message?.content ?? "";
    console.log("[detectCategory] Groq raw:", raw);

    const parsed = extractJson<{
      category?: string;
      confidence?: number;
      reasoning?: string;
    }>(raw);

    if (!parsed) {
      console.warn("[detectCategory] Could not extract JSON from response");
      return fallback;
    }

    // Validate response has required fields
    if (typeof parsed.category !== "string") {
      console.warn("[detectCategory] Missing or invalid category field");
      return fallback;
    }

    // Normalize in case the model prefixes the value with a group name
    // (e.g. "Crime: murder" or "Crime/murder" instead of just "murder") —
    // take the text after the last ":" or "/" and snake_case it
    const normalizedCategory = parsed.category
      .split(/[:/]/)
      .pop()!
      .trim()
      .toLowerCase()
      .replace(/\s+/g, "_");

    // Reject if the model hallucinated a category outside the allowed list
    const category = VALID_CATEGORIES.includes(
      normalizedCategory as DetectedCategory,
    )
      ? (normalizedCategory as DetectedCategory)
      : "other";

    if (category === "other" && normalizedCategory !== "other") {
      console.warn(
        `[detectCategory] Unrecognized category "${parsed.category}" (normalized: "${normalizedCategory}"), defaulted to other`,
      );
    }

    // Validate and clamp confidence to 0-100
    const confidence =
      typeof parsed.confidence === "number"
        ? Math.min(Math.max(parsed.confidence, 0), 100)
        : 60;

    const reasoning =
      typeof parsed.reasoning === "string" ? parsed.reasoning : "";

    console.log(`[detectCategory] Result: ${category} (${confidence}%)`);

    return {
      category,
      confidence,
      reasoning,
    };
  } catch (err) {
    console.error("[detectCategory] Error:", err);
    return fallback;
  }
}
