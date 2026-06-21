"use client";

import { Wind } from "lucide-react";
import { AirQualityData } from "@/components/services/weather/types/types";
import { calcUSAQI } from "@/components/services/weather/lib/helpers";

// ── AQI config (US AQI scale) ───────────────────────────────────────────

function getAQIConfig(aqi: number) {
  if (aqi <= 50)
    return {
      label: "ভালো",
      color: "text-green-600",
      bg: "bg-green-50",
      border: "border-green-200",
      bar: "bg-green-500",
    };
  if (aqi <= 100)
    return {
      label: "মোটামুটি",
      color: "text-yellow-600",
      bg: "bg-yellow-50",
      border: "border-yellow-200",
      bar: "bg-yellow-500",
    };
  if (aqi <= 150)
    return {
      label: "সংবেদনশীলদের জন্য ক্ষতিকর",
      color: "text-orange-500",
      bg: "bg-orange-50",
      border: "border-orange-200",
      bar: "bg-orange-400",
    };
  if (aqi <= 200)
    return {
      label: "অস্বাস্থ্যকর",
      color: "text-orange-600",
      bg: "bg-orange-50",
      border: "border-orange-300",
      bar: "bg-orange-500",
    };
  if (aqi <= 300)
    return {
      label: "খুব অস্বাস্থ্যকর",
      color: "text-red-600",
      bg: "bg-red-50",
      border: "border-red-200",
      bar: "bg-red-500",
    };
  return {
    label: "বিপজ্জনক",
    color: "text-purple-700",
    bg: "bg-purple-50",
    border: "border-purple-200",
    bar: "bg-purple-600",
  };
}

const POLLUTANTS = [
  { key: "pm2_5", label: "PM2.5" },
  { key: "pm10", label: "PM10" },
  { key: "no2", label: "NO₂" },
  { key: "o3", label: "O₃" },
  { key: "so2", label: "SO₂" },
  { key: "co", label: "CO" },
] as const;

// ── Component ───────────────────────────────────────────────────────────

export function AirQualityCard({ aq }: { aq: AirQualityData }) {
  const usAqi = calcUSAQI(aq.components.pm2_5);
  const cfg = getAQIConfig(usAqi);

  return (
    <div className={`rounded-2xl border ${cfg.border} ${cfg.bg} p-4`}>
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <div className="w-7 h-7 rounded-lg flex items-center justify-center bg-white/70">
          <Wind className={`w-4 h-4 ${cfg.color}`} />
        </div>
        <span className="text-sm font-semibold text-gray-700">
          বায়ু মান সূচক (AQI)
        </span>

        {/* Score badge */}
        <div className="ml-auto flex items-center gap-2">
          <span className={`text-3xl font-bold ${cfg.color}`}>{usAqi}</span>
          <div className="flex flex-col items-end">
            <span className={`text-xs font-semibold ${cfg.color}`}>
              {cfg.label}
            </span>
            <span className="text-[10px] text-gray-400">US AQI</span>
          </div>
        </div>
      </div>

      {/* Progress bar (0–500 scale) */}
      <div className="h-2 bg-white/60 rounded-full mb-4 overflow-hidden">
        <div
          className={`h-2 rounded-full transition-all duration-500 ${cfg.bar}`}
          style={{ width: `${Math.min((usAqi / 500) * 100, 100)}%` }}
        />
      </div>

      {/* Pollutants grid */}
      <div className="grid grid-cols-3 gap-2">
        {POLLUTANTS.map(({ key, label }) => (
          <div
            key={key}
            className="flex flex-col items-center bg-white/60 rounded-xl px-2 py-2 gap-0.5"
          >
            <span className="text-[11px] text-gray-500 font-medium">
              {label}
            </span>
            <span className="text-xs font-semibold text-gray-700">
              {aq.components[key].toFixed(1)}
            </span>
            <span className="text-[10px] text-gray-400">μg/m³</span>
          </div>
        ))}
      </div>
    </div>
  );
}
