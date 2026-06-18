import {
  MapPin,
  Droplets,
  Wind,
  Eye,
  Thermometer,
  Sun,
  Cloud,
} from "lucide-react";
import { WeatherData } from "./types/types";
import { WeatherIcon } from "./WeatherIcon";
import { toBN, getBanglaDate, getWindDir, timeFromUnix } from "./lib/helpers";

interface CurrentWeatherCardProps {
  weather: WeatherData;
  lastUpdated: string;
}

// ── Current conditions card ─────────────────────────────────────────────

/** Large card showing current temperature, condition, and a 6-metric grid */
export function CurrentWeatherCard({
  weather,
  lastUpdated,
}: CurrentWeatherCardProps) {
  const metrics = [
    {
      icon: <Droplets className="w-4 h-4 text-blue-500" />,
      label: "আর্দ্রতা",
      value: `${toBN(weather.humidity)}%`,
    },
    {
      icon: <Wind className="w-4 h-4 text-gray-500" />,
      label: "বায়ু",
      value: `${toBN(weather.wind_speed)} কি/ঘ`,
      sub: getWindDir(weather.wind_deg),
    },
    {
      icon: <Eye className="w-4 h-4 text-green-600" />,
      label: "দৃশ্যমানতা",
      value: `${toBN(weather.visibility)} কি.মি`,
    },
    {
      icon: <Thermometer className="w-4 h-4 text-red-500" />,
      label: "বায়ুচাপ",
      value: `${toBN(weather.pressure)} hPa`,
    },
    {
      icon: <Sun className="w-4 h-4 text-amber-500" />,
      label: "সূর্যোদয়",
      value: timeFromUnix(weather.sunrise),
    },
    {
      icon: <Cloud className="w-4 h-4 text-gray-400" />,
      label: "মেঘলা",
      value: `${toBN(weather.clouds)}%`,
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      {/* Hero gradient header */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 px-5 py-5 text-white">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            {/* District name */}
            <div className="flex items-center gap-2 mb-2">
              <MapPin className="w-4 h-4 text-green-200" />
              <p className="text-green-100 text-sm">{weather.district}</p>
            </div>

            {/* Temperature + condition */}
            <div className="flex items-end gap-3">
              <span className="text-6xl sm:text-7xl font-light leading-none">
                {toBN(weather.temp)}°
              </span>
              <div className="pb-1.5">
                <p className="text-lg text-green-100">{weather.condition}</p>
                <p className="text-sm text-green-200">
                  অনুভূতি {toBN(weather.feels_like)}°C
                </p>
              </div>
            </div>

            {/* Min / max / rainfall */}
            <div className="flex flex-wrap gap-x-3 gap-y-1 mt-3 text-sm text-green-200">
              <span>সর্বোচ্চ {toBN(weather.temp_max)}°</span>
              <span className="text-green-400">·</span>
              <span>সর্বনিম্ন {toBN(weather.temp_min)}°</span>
              {weather.rain_1h > 0 && (
                <>
                  <span className="text-green-400">·</span>
                  <span>বৃষ্টিপাত {toBN(weather.rain_1h)} মি.মি</span>
                </>
              )}
            </div>
          </div>

          {/* Weather icon badge */}
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
            <WeatherIcon code={weather.condition_code} size={10} />
          </div>
        </div>

        {/* Date + last-updated row */}
        <div className="flex items-center justify-between mt-4 pt-3 border-t border-green-500/40 text-sm">
          <p className="text-green-100">{getBanglaDate()}</p>
          {lastUpdated && (
            <p className="text-green-200 text-xs">আপডেট: {lastUpdated}</p>
          )}
        </div>
      </div>

      {/* Metrics grid */}
      <div className="grid grid-cols-3 sm:grid-cols-6 divide-x divide-y divide-gray-100">
        {metrics.map((m, i) => (
          <div
            key={i}
            className="flex flex-col items-center justify-center p-3 gap-1 hover:bg-gray-50 transition-colors"
          >
            <div className="w-7 h-7 rounded-lg bg-gray-50 flex items-center justify-center">
              {m.icon}
            </div>
            <p className="text-[10px] text-gray-400 text-center">{m.label}</p>
            <p className="text-xs font-semibold text-gray-800 text-center">
              {m.value}
            </p>
            {m.sub && <p className="text-[10px] text-gray-400">{m.sub}</p>}
          </div>
        ))}
      </div>
    </div>
  );
}
