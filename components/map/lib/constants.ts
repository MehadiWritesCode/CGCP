export const DHAKA_CENTER: [number, number] = [23.8103, 90.4125];

export const CRIME_CATEGORIES = [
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
] as const;

export const LAYER_CONFIG = [
  { key: "hospital", label: "হাসপাতাল", emoji: "🏥", color: "#E24B4A" },
  { key: "police", label: "থানা", emoji: "🚔", color: "#1a3c8f" },
  { key: "fire", label: "ফায়ার", emoji: "🚒", color: "#f97316" },
] as const;

export const POI_DEFS = {
  hospital: { bg: "#E24B4A", emoji: "🏥" },
  police: { bg: "#1a3c8f", emoji: "🚔" },
  fire: { bg: "#f97316", emoji: "🚒" },
} as const;
