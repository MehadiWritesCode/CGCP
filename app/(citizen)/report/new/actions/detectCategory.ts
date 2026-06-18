"use server";

import Groq from "groq-sdk";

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

Allowed categories (choose ONLY from these English names):
- Crime: murder, robbery, theft, rape, assault, threat, kidnapping, fraud, drug, vandalism, crime_other
- Urban infrastructure: road_damage, traffic_light, street_light, footpath, bridge_damage, drainage, garbage, public_property, water_supply, gas_supply, urban_other
- Emergency: fire, flood, accident, building_collapse, gas_leak, emergency_other
- Health: health_hazard, epidemic, hospital_issue, health_other
- Environment: air_pollution, water_pollution, noise_pollution, tree_cutting, environment_other
- Power/electricity: power_outage, power_other
- Catch-all: other

⚠️ CRITICAL: category field must be one of the English names above. Do NOT use Bengali translations.

Pick the MOST SPECIFIC matching category. Use "other" only if nothing fits.
Respond ONLY in valid JSON, no markdown, no extra text:
{"category": "road_damage", "confidence": 90, "reasoning": "Brief explanation"}`;

    const response = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "user", content: prompt }],
      max_tokens: 150,
      temperature: 0.1,
    });

    const raw = response.choices[0]?.message?.content ?? "";
    console.log("[detectCategory] Groq raw:", raw);

    const cleaned = raw.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);

    // Validate response has required fields
    if (typeof parsed.category !== "string") {
      console.warn("[detectCategory] Missing or invalid category field");
      return fallback;
    }

    // Reject if the model hallucinated a category outside the allowed list
    const category = VALID_CATEGORIES.includes(
      parsed.category as DetectedCategory,
    )
      ? (parsed.category as DetectedCategory)
      : "other";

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
