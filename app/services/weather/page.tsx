"use client";

import { useState, useEffect, useRef } from "react";
import {
  MapPin,
  Search,
  Navigation,
  RefreshCw,
  CloudRain,
  ChevronDown,
  X,
  AlertTriangle,
} from "lucide-react";

import { DISTRICTS } from "@/components/services/weather/lib/districts";
import {
  fetchCurrent,
  fetchForecast,
  fetchAirQuality,
} from "@/components/services/weather/lib/api";
import {
  getRainMessage,
  toBN,
} from "@/components/services/weather/lib/helpers";
import {
  WeatherData,
  HourlyItem,
  DailyItem,
  AirQualityData,
} from "@/components/services/weather/types/types";
import { RainAlert } from "@/components/services/weather/RainAlert";
import { CurrentWeatherCard } from "@/components/services/weather/CurrentWeatherCrad";
import { HourlyForecast } from "@/components/services/weather/HourlyForecast";
import { DailyForecast } from "@/components/services/weather/DailyForeCast";
import { QuickServices } from "@/components/services/weather/QuickServices";
import { AirQualityCard } from "@/components/services/weather/AirQualityCard";

// ── WeatherPage ─────────────────────────────────────────────────────────

export default function WeatherPage() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [hourly, setHourly] = useState<HourlyItem[]>([]);
  const [daily, setDaily] = useState<DailyItem[]>([]);
  const [aq, setAq] = useState<AirQualityData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [showDrop, setShowDrop] = useState(false);
  const [locating, setLocating] = useState(false);
  const [lastUpdated, setLastUpdated] = useState("");

  const dropRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const normalise = (s: string) => s.toLowerCase().trim();

  const filtered = DISTRICTS.filter((d) => {
    const q = normalise(query);
    if (!q) return true;
    return d.name.includes(query.trim()) || normalise(d.en).includes(q);
  }).slice(0, 10);

  // ── Data loading ──────────────────────────────────────────────────────

  async function load(lat: number, lon: number, name: string) {
    setLoading(true);
    setError("");
    try {
      const [w, f, airData] = await Promise.all([
        fetchCurrent(lat, lon, name),
        fetchForecast(lat, lon),
        fetchAirQuality(lat, lon),
      ]);
      setWeather(w);
      setHourly(f.hourly);
      setDaily(f.daily);
      setAq(airData);
      const now = new Date();
      setLastUpdated(
        `${toBN(now.getHours())}:${toBN(String(now.getMinutes()).padStart(2, "0"))}`,
      );
    } catch {
      setError(
        "আবহাওয়া তথ্য লোড করতে সমস্যা হয়েছে। API key ও ইন্টারনেট সংযোগ যাচাই করুন।",
      );
    } finally {
      setLoading(false);
    }
  }

  // ── District picker ───────────────────────────────────────────────────

  function pick(d: (typeof DISTRICTS)[0]) {
    setQuery(d.name);
    setShowDrop(false);
    load(d.lat, d.lon, d.name);
  }

  // ── Geolocation ───────────────────────────────────────────────────────

  function useLocation() {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setQuery("আপনার অবস্থান");
        load(pos.coords.latitude, pos.coords.longitude, "আপনার অবস্থান");
      },
      () => {
        setLocating(false);
        setError("অবস্থান চিহ্নিত করা যায়নি। অনুমতি দিন।");
      },
    );
  }

  // ── Click-outside → close dropdown ───────────────────────────────────

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropRef.current && !dropRef.current.contains(e.target as Node))
        setShowDrop(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // ── Load Dhaka on mount ───────────────────────────────────────────────

  useEffect(() => {
    const dhaka = DISTRICTS[0];
    setQuery(dhaka.name);
    load(dhaka.lat, dhaka.lon, dhaka.name);
  }, []);

  const nextPop =
    hourly.length > 0
      ? Math.round(Math.max(...hourly.slice(0, 2).map((h) => h.pop)) * 100)
      : 0;

  const rainInfo = weather
    ? getRainMessage(nextPop, weather.condition_code)
    : null;

  // ── Render ────────────────────────────────────────────────────────────

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ── Sticky header with search bar ── */}
      <div className="bg-white border-b border-gray-100 sticky top-0 z-20 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center gap-3">
          {/* Brand logo */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-lg bg-green-600 flex items-center justify-center">
              <CloudRain className="w-4 h-4 text-white" />
            </div>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold text-gray-800 leading-none">
                আবহাওয়া
              </p>
              <p className="text-[11px] text-gray-400 leading-none mt-0.5">
                CGCP সার্ভিস
              </p>
            </div>
          </div>

          {/* Search input + dropdown */}
          <div className="flex-1 relative" ref={dropRef}>
            <div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-xl px-3 py-2 focus-within:border-green-500 focus-within:ring-2 focus-within:ring-green-100 transition-all">
              <Search className="w-4 h-4 text-gray-400 shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowDrop(true);
                }}
                onFocus={() => setShowDrop(true)}
                placeholder="জেলার নাম লিখুন... (e.g. ঢাকা or Dhaka)"
                className="flex-1 bg-transparent text-sm text-gray-700 placeholder-gray-400 outline-none min-w-0"
              />
              {query && (
                <button
                  onClick={() => {
                    setQuery("");
                    setShowDrop(true);
                    inputRef.current?.focus();
                  }}
                >
                  <X className="w-3.5 h-3.5 text-gray-400 hover:text-gray-600" />
                </button>
              )}
              <ChevronDown className="w-4 h-4 text-gray-400 shrink-0" />
            </div>

            {/* Dropdown list */}
            {showDrop && filtered.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-xl shadow-xl z-50 overflow-hidden max-h-60 overflow-y-auto">
                {filtered.map((d) => (
                  <button
                    key={d.en}
                    onClick={() => pick(d)}
                    className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-green-50 text-left transition-colors group"
                  >
                    <MapPin className="w-3.5 h-3.5 text-gray-400 group-hover:text-green-600 shrink-0" />
                    <span className="text-sm text-gray-700 group-hover:text-green-700 font-medium">
                      {d.name}
                    </span>
                    <span className="text-xs text-gray-400 ml-auto">
                      {d.en}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Geolocation button */}
          <button
            onClick={useLocation}
            disabled={locating}
            className="flex items-center gap-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-medium px-3 py-2 rounded-xl transition-colors disabled:opacity-60 shrink-0"
          >
            {locating ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Navigation className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">আমার অবস্থান</span>
          </button>
        </div>
      </div>

      {/* ── Main content ── */}
      <div className="max-w-5xl mx-auto px-4 py-5 space-y-4">
        {/* Error banner */}
        {error && (
          <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 text-sm">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Loading spinner */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <div className="w-14 h-14 rounded-2xl bg-green-100 flex items-center justify-center">
              <RefreshCw className="w-7 h-7 text-green-600 animate-spin" />
            </div>
            <p className="text-gray-500 text-sm">আবহাওয়া তথ্য আনা হচ্ছে...</p>
          </div>
        )}

        {weather && !loading && (
          <>
            {/* 1. Rain advisory banner */}
            {rainInfo && <RainAlert rainInfo={rainInfo} nextPop={nextPop} />}

            {/* 2. Current conditions card */}
            <CurrentWeatherCard weather={weather} lastUpdated={lastUpdated} />

            {/* 3. Air quality card */}
            {aq && <AirQualityCard aq={aq} />}

            {/* 4. Hourly forecast strip (next 24 h) */}
            <HourlyForecast hourly={hourly} />

            {/* 5. 5-day daily forecast */}
            <DailyForecast daily={daily} />

            {/* 6. Quick-service shortcuts */}
            <QuickServices />

            {/* Attribution */}
            <p className="text-center text-xs text-gray-400 pb-2">
              তথ্য সূত্র: OpenWeatherMap · CGCP বাংলাদেশ
            </p>
          </>
        )}
      </div>
    </div>
  );
}
