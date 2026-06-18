import { Clock } from "lucide-react";
import { HourlyItem } from "./types/types";
import { WeatherIcon, RainBar } from "./WeatherIcon";
import { toBN, getHourLabel } from "./lib/helpers";

interface HourlyForecastProps {
  hourly: HourlyItem[];
}

// ── Hourly precipitation strip ──────────────────────────────────────────

/** Horizontally scrollable strip showing next 24 hours of weather + rain probability */
export function HourlyForecast({ hourly }: HourlyForecastProps) {
  if (hourly.length === 0) return null;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-gray-100 flex items-center gap-2">
        <Clock className="w-4 h-4 text-green-600" />
        <h2 className="text-sm font-semibold text-gray-700">
          পরবর্তী ২৪ ঘণ্টায় বৃষ্টির সম্ভাবনা
        </h2>
      </div>

      {/* Scrollable hour slots */}
      <div className="overflow-x-auto">
        <div className="flex min-w-max px-3 py-4 gap-1">
          {hourly.map((h, i) => {
            const popPct = Math.round(h.pop * 100);
            return (
              <div
                key={i}
                className="flex flex-col items-center gap-2 px-3 py-2 rounded-xl hover:bg-gray-50 transition-colors min-w-[76px]"
              >
                <p className="text-[11px] text-gray-400 text-center whitespace-nowrap leading-tight">
                  {getHourLabel(h.dt)}
                </p>
                <WeatherIcon code={h.condition_code} size={5} />
                <p className="text-sm font-semibold text-gray-800">
                  {toBN(h.temp)}°
                </p>
                <div className="w-full">
                  <RainBar value={popPct} />
                </div>
                <p
                  className={`text-xs font-semibold ${
                    popPct >= 80
                      ? "text-red-500"
                      : popPct >= 50
                        ? "text-amber-500"
                        : "text-blue-400"
                  }`}
                >
                  {toBN(popPct)}%
                </p>
                {h.rain > 0 && (
                  <p className="text-[10px] text-blue-400">
                    {toBN(h.rain.toFixed(1))}মি.মি
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Colour legend */}
      <div className="px-5 py-2.5 bg-gray-50 border-t border-gray-100 flex items-center gap-4 text-[11px] text-gray-400">
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-blue-400 inline-block" /> কম
          সম্ভাবনা
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-400 inline-block" />{" "}
          মাঝারি
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-red-400 inline-block" />{" "}
          প্রবল সম্ভাবনা
        </span>
      </div>
    </div>
  );
}
