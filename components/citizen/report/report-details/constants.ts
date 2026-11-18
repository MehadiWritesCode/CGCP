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

// components/citizen/report-details/constants.ts
import type {
  ReportStatus,
  ReportCategory,
} from "@/lib/schemas/citizen/report-details";

// ── Status config ─────────────────────────────────────────────────────────
export const STATUS_CONFIG: Record<
  ReportStatus,
  { label: string; color: string; bg: string; dotColor: string }
> = {
  pending: {
    label: "অপেক্ষমান",
    color: "text-yellow-700",
    bg: "bg-yellow-100",
    dotColor: "bg-yellow-500",
  },
  ai_verified: {
    label: "AI যাচাইকৃত",
    color: "text-blue-700",
    bg: "bg-blue-100",
    dotColor: "bg-blue-500",
  },
  ai_rejected: {
    label: "প্রত্যাখ্যাত",
    color: "text-red-700",
    bg: "bg-red-100",
    dotColor: "bg-red-500",
  },
  assigned: {
    label: "নিযুক্ত",
    color: "text-purple-700",
    bg: "bg-purple-100",
    dotColor: "bg-purple-500",
  },
  in_progress: {
    label: "চলমান",
    color: "text-orange-700",
    bg: "bg-orange-100",
    dotColor: "bg-orange-500",
  },
  resolved: {
    label: "সমাধান হয়েছে",
    color: "text-green-700",
    bg: "bg-green-100",
    dotColor: "bg-green-500",
  },
  closed: {
    label: "বন্ধ",
    color: "text-gray-600",
    bg: "bg-gray-100",
    dotColor: "bg-gray-400",
  },
  reopened: {
    label: "পুনরায় খোলা",
    color: "text-red-700",
    bg: "bg-red-100",
    dotColor: "bg-red-500",
  },
};

// ── Category labels — full enum coverage (mirrors database.types.ts) ──────
export const CATEGORY_LABEL: Record<ReportCategory, string> = {
  // Crime
  murder: "হত্যা",
  robbery: "ডাকাতি",
  theft: "চুরি",
  rape: "ধর্ষণ",
  assault: "শারীরিক আক্রমণ",
  threat: "হুমকি",
  kidnapping: "অপহরণ",
  fraud: "প্রতারণা",
  drug: "মাদক",
  vandalism: "সম্পত্তি ক্ষতি",
  crime_other: "অন্যান্য অপরাধ",
  // Urban / Infrastructure
  road_damage: "রাস্তার ক্ষতি",
  traffic_light: "ট্রাফিক সংকেত",
  street_light: "রাস্তার আলো",
  footpath: "ফুটপাথ সমস্যা",
  bridge_damage: "সেতুর ক্ষতি",
  drainage: "ড্রেনেজ সমস্যা",
  garbage: "ময়লা আবর্জনা",
  public_property: "সরকারি সম্পদ",
  water_supply: "পানি সরবরাহ",
  gas_supply: "গ্যাস সরবরাহ",
  urban_other: "অন্যান্য নগর সমস্যা",
  // Emergency
  fire: "আগুন",
  flood: "বন্যা",
  accident: "দুর্ঘটনা",
  building_collapse: "ভবন ধসে পড়া",
  gas_leak: "গ্যাস লিক",
  emergency_other: "অন্যান্য জরুরি",
  // Health
  health_hazard: "স্বাস্থ্য ঝুঁকি",
  epidemic: "মহামারি",
  hospital_issue: "হাসপাতাল সমস্যা",
  health_other: "অন্যান্য স্বাস্থ্য",
  // Environment
  air_pollution: "বায়ু দূষণ",
  water_pollution: "পানি দূষণ",
  noise_pollution: "শব্দ দূষণ",
  tree_cutting: "গাছ কাটা",
  environment_other: "অন্যান্য পরিবেশ",
  // Power
  power_outage: "বিদ্যুৎ বিভ্রাট",
  power_other: "অন্যান্য বিদ্যুৎ",
  // Misc
  other: "অন্যান্য",
};

// ── Category group labels (for display grouping if needed) ────────────────
export const CATEGORY_GROUP: Record<string, ReportCategory[]> = {
  অপরাধ: [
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
  ],
  "নগর অবকাঠামো": [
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
  ],
  "জরুরি অবস্থা": [
    "fire",
    "flood",
    "accident",
    "building_collapse",
    "gas_leak",
    "emergency_other",
  ],
  স্বাস্থ্য: ["health_hazard", "epidemic", "hospital_issue", "health_other"],
  পরিবেশ: [
    "air_pollution",
    "water_pollution",
    "noise_pollution",
    "tree_cutting",
    "environment_other",
  ],
  বিদ্যুৎ: ["power_outage", "power_other"],
  অন্যান্য: ["other"],
};
