import { CloudRain, Droplets } from "lucide-react";
import { DailyItem } from "./types/types";
import { WeatherIcon, RainBar } from "./WeatherIcon";
import { toBN, getBanglaDay } from "./lib/helpers";

interface DailyForecastProps {
  daily: DailyItem[];
}

// ── 5-day forecast list ─────────────────────────────────────────────────

/** Lists the next 5 days with condition, rain probability bar, and min/max temps */
export function DailyForecast({ daily }: DailyForecastProps) {
  if (daily.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-gray-100 flex items-center gap-2">
        <CloudRain className="w-4 h-4 text-green-600" />
        <h2 className="text-sm font-semibold text-gray-700">
          পরবর্তী ৫ দিনের পূর্বাভাস
        </h2>
      </div>

      {/* Day rows */}
      <div className="divide-y divide-gray-50">
        {daily.map((d, i) => {
          const popPct = Math.round(d.pop * 100);
          return (
            <div
              key={i}
              className="flex items-center gap-3 px-5 py-3.5 hover:bg-gray-50 transition-colors"
            >
              {/* Day abbreviation */}
              <span className="text-sm text-gray-500 w-10 shrink-0">
                {getBanglaDay(d.dt)}
              </span>

              {/* Condition icon */}
              <WeatherIcon code={d.condition_code} size={4} />

              {/* Condition label */}
              <span className="text-sm text-gray-600 flex-1 min-w-0 truncate">
                {d.condition}
              </span>

              {/* Rain probability bar */}
              <div className="flex items-center gap-2 w-28 shrink-0">
                <Droplets className="w-3 h-3 text-blue-400 shrink-0" />
                <div className="flex-1">
                  <RainBar value={popPct} />
                </div>
                <span
                  className={`text-xs font-medium w-8 text-right shrink-0 ${
                    popPct >= 80
                      ? "text-red-500"
                      : popPct >= 50
                        ? "text-amber-500"
                        : "text-blue-400"
                  }`}
                >
                  {toBN(popPct)}%
                </span>
              </div>

              {/* Min / max temperature */}
              <div className="flex items-center gap-1 shrink-0">
                <span className="text-xs text-blue-400">
                  {toBN(d.temp_min)}°
                </span>
                <span className="text-gray-200 text-xs">—</span>
                <span className="text-sm font-semibold text-gray-800">
                  {toBN(d.temp_max)}°
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
