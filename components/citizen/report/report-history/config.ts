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

// components/citizen/report/report-history/config.ts

import type {
  ReportStatus,
  ReportCategory,
} from "@/lib/schemas/citizen/report-history";

// ── Status display ────────────────────────────────────────────────────────────

export const STATUS_CONFIG: Record<
  ReportStatus,
  { label: string; color: string; bg: string }
> = {
  pending: {
    label: "অপেক্ষমান",
    color: "text-yellow-700",
    bg: "bg-yellow-100",
  },
  ai_verified: {
    label: "AI যাচাইকৃত",
    color: "text-blue-700",
    bg: "bg-blue-100",
  },
  ai_rejected: {
    label: "প্রত্যাখ্যাত",
    color: "text-red-700",
    bg: "bg-red-100",
  },
  assigned: { label: "নিযুক্ত", color: "text-purple-700", bg: "bg-purple-100" },
  in_progress: {
    label: "চলমান",
    color: "text-orange-700",
    bg: "bg-orange-100",
  },
  resolved: {
    label: "সমাধান হয়েছে",
    color: "text-green-700",
    bg: "bg-green-100",
  },
  closed: { label: "বন্ধ", color: "text-gray-600", bg: "bg-gray-100" },
  reopened: { label: "পুনরায় খোলা", color: "text-red-700", bg: "bg-red-100" },
};

export const FALLBACK_STATUS_CONFIG = {
  label: "অজানা",
  color: "text-gray-600",
  bg: "bg-gray-100",
};

// ── Sub-category display ──────────────────────────────────────────────────────
// Keys here are the LEAF sub_category values stored in the DB column,
// not the parent (crime / urban / …) keys.

export const SUB_CATEGORY_LABEL: Partial<Record<ReportCategory, string>> = {
  // crime
  murder: "হত্যা",
  robbery: "ডাকাতি",
  theft: "চুরি",
  rape: "যৌন নিপীড়ন",
  assault: "মারধর",
  threat: "হুমকি",
  kidnapping: "অপহরণ",
  fraud: "প্রতারণা",
  drug: "মাদক",
  vandalism: "ভাঙচুর",
  crime_other: "অন্যান্য অপরাধ",
  // urban
  road_damage: "রাস্তার ক্ষতি",
  traffic_light: "ট্রাফিক লাইট",
  street_light: "রাস্তার আলো",
  footpath: "ফুটপাথ সমস্যা",
  bridge_damage: "সেতু ক্ষতি",
  drainage: "ড্রেনেজ সমস্যা",
  garbage: "ময়লা আবর্জনা",
  public_property: "সরকারি সম্পদ",
  water_supply: "পানি সরবরাহ",
  gas_supply: "গ্যাস সরবরাহ",
  urban_other: "অন্যান্য নগর",
  // emergency
  fire: "আগুন",
  flood: "বন্যা",
  accident: "দুর্ঘটনা",
  building_collapse: "ভবন ধস",
  gas_leak: "গ্যাস লিক",
  emergency_other: "অন্যান্য জরুরি",
  // health
  health_hazard: "স্বাস্থ্য ঝুঁকি",
  epidemic: "মহামারী",
  hospital_issue: "হাসপাতাল সমস্যা",
  health_other: "অন্যান্য স্বাস্থ্য",
  // environment
  air_pollution: "বায়ু দূষণ",
  water_pollution: "পানি দূষণ",
  noise_pollution: "শব্দ দূষণ",
  tree_cutting: "গাছ কাটা",
  environment_other: "অন্যান্য পরিবেশ",
  // power
  power_outage: "বিদ্যুৎ বিভ্রাট",
  power_other: "অন্যান্য বিদ্যুৎ",
  // other
  other: "অন্যান্য",
};

export const SUB_CATEGORY_EMOJI: Partial<Record<ReportCategory, string>> = {
  // crime
  murder: "⚔️",
  robbery: "🦹",
  theft: "🛍️",
  rape: "🚨",
  assault: "👊",
  threat: "😠",
  kidnapping: "🚷",
  fraud: "💸",
  drug: "💊",
  vandalism: "🔨",
  crime_other: "📋",
  // urban
  road_damage: "🛣️",
  traffic_light: "🚦",
  street_light: "💡",
  footpath: "🚶",
  bridge_damage: "🌉",
  drainage: "🌊",
  garbage: "🗑️",
  public_property: "🏛️",
  water_supply: "💧",
  gas_supply: "🔥",
  urban_other: "🏙️",
  // emergency
  fire: "🔥",
  flood: "🌊",
  accident: "🚑",
  building_collapse: "🏚️",
  gas_leak: "💨",
  emergency_other: "🆘",
  // health
  health_hazard: "⚕️",
  epidemic: "🦠",
  hospital_issue: "🏥",
  health_other: "❤️",
  // environment
  air_pollution: "🌫️",
  water_pollution: "🚱",
  noise_pollution: "🔊",
  tree_cutting: "🌲",
  environment_other: "🌿",
  // power
  power_outage: "⚡",
  power_other: "🔌",
  // other
  other: "📋",
};

export const FALLBACK_EMOJI = "📋";

// ── Active statuses for "pending" count ───────────────────────────────────────
export const ACTIVE_STATUSES = new Set<ReportStatus>([
  "pending",
  "ai_verified",
  "assigned",
  "in_progress",
]);
