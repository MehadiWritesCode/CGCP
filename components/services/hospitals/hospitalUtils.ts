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

// Haversine distance in km
export function getDistanceKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatDistance(km: number): string {
  return km < 1 ? `${Math.round(km * 1000)} মি` : `${km.toFixed(1)} কি.মি`;
}

// Bangla <-> English transliteration map for smart search
const bnToEn: Record<string, string> = {
  ঢাকা: "dhaka",
  চট্টগ্রাম: "chittagong",
  সিলেট: "sylhet",
  রাজশাহী: "rajshahi",
  খুলনা: "khulna",
  বরিশাল: "barisal",
  ময়মনসিংহ: "mymensingh",
  রংপুর: "rangpur",
  হাসপাতাল: "hospital",
  মেডিকেল: "medical",
  ক্লিনিক: "clinic",
  জেনারেল: "general",
  সরকারি: "government",
  বেসরকারি: "private",
};

// Simple fuzzy match: checks if query chars appear in order in target
function fuzzyMatch(query: string, target: string): boolean {
  let qi = 0;
  for (let i = 0; i < target.length && qi < query.length; i++) {
    if (target[i] === query[qi]) qi++;
  }
  return qi === query.length;
}

export function smartSearch(query: string, text: string): boolean {
  const q = query.toLowerCase().trim();
  const t = text.toLowerCase();

  if (!q) return true;
  if (t.includes(q)) return true;

  // Try transliteration
  for (const [bn, en] of Object.entries(bnToEn)) {
    if (q.includes(bn) && t.includes(en)) return true;
    if (q.includes(en) && t.includes(bn)) return true;
  }

  // Fuzzy match for short queries (typo tolerance)
  if (q.length >= 3) return fuzzyMatch(q, t);

  return false;
}

export function shareHospital(hospital: {
  name: string;
  address?: string | null;
  phone?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}) {
  const mapLink =
    hospital.latitude && hospital.longitude
      ? `\nমানচিত্র: https://www.google.com/maps?q=${hospital.latitude},${hospital.longitude}`
      : "";
  const phone = hospital.phone ? `\nফোন: ${hospital.phone}` : "";
  const text = `🏥 ${hospital.name}\n📍 ${hospital.address ?? ""}${phone}${mapLink}`;

  if (navigator.share) {
    navigator.share({ title: hospital.name, text });
  } else {
    navigator.clipboard.writeText(text);
  }
}

// Favorites stored in localStorage
const FAV_KEY = "hospital_favorites";

export function getFavorites(): string[] {
  try {
    return JSON.parse(localStorage.getItem(FAV_KEY) ?? "[]");
  } catch {
    return [];
  }
}

export function toggleFavorite(id: string): boolean {
  const favs = getFavorites();
  const idx = favs.indexOf(id);
  if (idx === -1) {
    favs.push(id);
  } else {
    favs.splice(idx, 1);
  }
  localStorage.setItem(FAV_KEY, JSON.stringify(favs));
  return idx === -1; // true = added
}

export function isFavorite(id: string): boolean {
  return getFavorites().includes(id);
}

// Specialty keywords mapping
export const SPECIALTIES = [
  { label: "শিশু", keywords: ["শিশু", "pediatric", "children"] },
  { label: "হৃদরোগ", keywords: ["হৃদরোগ", "cardiac", "heart", "cardio"] },
  {
    label: "অর্থোপেডিক",
    keywords: ["অর্থোপেডিক", "orthopedic", "bone", "হাড়"],
  },
  { label: "চক্ষু", keywords: ["চক্ষু", "eye", "ophthalmology"] },
  { label: "মাতৃসেবা", keywords: ["মাতৃ", "maternity", "gynecology", "নারী"] },
  { label: "ক্যান্সার", keywords: ["ক্যান্সার", "cancer", "oncology"] },
  { label: "দাঁত", keywords: ["দন্ত", "দাঁত", "dental"] },
  { label: "মানসিক", keywords: ["মানসিক", "mental", "psychiatry"] },
];

export function matchesSpecialty(
  hospital: { name: string; type?: string | null },
  specialty: (typeof SPECIALTIES)[0],
): boolean {
  const text = `${hospital.name} ${hospital.type ?? ""}`.toLowerCase();
  return specialty.keywords.some((kw) => text.includes(kw.toLowerCase()));
}
