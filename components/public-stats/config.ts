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

// components/public-stats/config.ts

export const CATEGORY_LABELS: Record<string, string> = {
  murder: "হত্যা",
  robbery: "ডাকাতি",
  theft: "চুরি",
  rape: "ধর্ষণ",
  assault: "মারধর",
  threat: "হুমকি",
  kidnapping: "অপহরণ",
  fraud: "প্রতারণা",
  drug: "মাদক",
  vandalism: "ভাঙচুর",
  crime_other: "অন্যান্য অপরাধ",
  road_damage: "রাস্তার ক্ষতি",
  traffic_light: "ট্রাফিক লাইট",
  street_light: "রাস্তার আলো",
  footpath: "ফুটপাথ",
  bridge_damage: "সেতু ক্ষতি",
  drainage: "ড্রেনেজ",
  garbage: "ময়লা",
  public_property: "সরকারি সম্পদ",
  water_supply: "পানি সরবরাহ",
  gas_supply: "গ্যাস",
  urban_other: "অন্যান্য নগর",
  fire: "আগুন",
  flood: "বন্যা",
  accident: "দুর্ঘটনা",
  building_collapse: "ভবন ধস",
  gas_leak: "গ্যাস লিক",
  emergency_other: "অন্যান্য জরুরি",
  health_hazard: "স্বাস্থ্য ঝুঁকি",
  epidemic: "মহামারী",
  hospital_issue: "হাসপাতাল",
  health_other: "অন্যান্য স্বাস্থ্য",
  air_pollution: "বায়ু দূষণ",
  water_pollution: "পানি দূষণ",
  noise_pollution: "শব্দ দূষণ",
  tree_cutting: "গাছ কাটা",
  environment_other: "অন্যান্য পরিবেশ",
  power_outage: "বিদ্যুৎ বিভ্রাট",
  power_other: "অন্যান্য বিদ্যুৎ",
  other: "অন্যান্য",
};

export const PARENT_LABELS: Record<
  string,
  { label: string; emoji: string; color: string }
> = {
  crime: { label: "অপরাধ", emoji: "🚨", color: "bg-red-500" },
  urban: { label: "নগর সমস্যা", emoji: "🏙️", color: "bg-blue-500" },
  emergency: { label: "জরুরি", emoji: "🆘", color: "bg-orange-500" },
  health: { label: "স্বাস্থ্য", emoji: "🏥", color: "bg-green-500" },
  environment: { label: "পরিবেশ", emoji: "🌿", color: "bg-teal-500" },
  power: { label: "বিদ্যুৎ", emoji: "⚡", color: "bg-yellow-500" },
  other: { label: "অন্যান্য", emoji: "📋", color: "bg-gray-400" },
};

export function toBanglaNum(n: number): string {
  const bn = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(n).replace(/\d/g, (d) => bn[parseInt(d)]);
}

export function pct(part: number, total: number): string {
  if (!total) return "০%";
  return `${toBanglaNum(Math.round((part / total) * 100))}%`;
}
