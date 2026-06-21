import {
  WeatherData,
  HourlyItem,
  DailyItem,
  AirQualityData,
} from "../types/types";
import { getBanglaCondition } from "./helpers";

const KEY = process.env.NEXT_PUBLIC_OPENWEATHER_API_KEY;

// ── OpenWeatherMap raw forecast item shape ──────────────────────────────

interface OWMForecastItem {
  dt: number;
  main: { temp: number; temp_min: number; temp_max: number };
  weather: { id: number }[];
  pop?: number;
  rain?: { "3h"?: number };
}

// ── Current weather ─────────────────────────────────────────────────────

export async function fetchCurrent(
  lat: number,
  lon: number,
  district: string,
): Promise<WeatherData> {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${KEY}&units=metric`,
  );
  if (!res.ok) throw new Error("Failed to fetch current weather");
  const d = await res.json();

  return {
    district,
    temp: Math.round(d.main.temp),
    feels_like: Math.round(d.main.feels_like),
    temp_min: Math.round(d.main.temp_min),
    temp_max: Math.round(d.main.temp_max),
    humidity: d.main.humidity,
    wind_speed: Math.round((d.wind?.speed ?? 0) * 3.6),
    wind_deg: d.wind?.deg ?? 0,
    visibility: Math.round((d.visibility ?? 10000) / 1000),
    pressure: d.main.pressure,
    condition: getBanglaCondition(d.weather[0].id),
    condition_code: d.weather[0].id,
    sunrise: d.sys.sunrise,
    sunset: d.sys.sunset,
    clouds: d.clouds?.all ?? 0,
    rain_1h: d.rain?.["1h"] ?? 0,
  };
}

// ── Forecast (hourly + 5-day daily) ────────────────────────────────────

export async function fetchForecast(
  lat: number,
  lon: number,
): Promise<{ hourly: HourlyItem[]; daily: DailyItem[] }> {
  const res = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${KEY}&units=metric&cnt=40`,
  );
  if (!res.ok) return { hourly: [], daily: [] };
  const d = await res.json();

  const hourly: HourlyItem[] = (d.list as OWMForecastItem[])
    .slice(0, 8)
    .map((item) => ({
      dt: item.dt,
      temp: Math.round(item.main.temp),
      condition_code: item.weather[0].id,
      condition: getBanglaCondition(item.weather[0].id),
      pop: item.pop ?? 0,
      rain: item.rain?.["3h"] ?? 0,
    }));

  const dayMap: Record<string, DailyItem> = {};
  for (const item of d.list as OWMForecastItem[]) {
    const key = new Date(item.dt * 1000).toLocaleDateString("en-US");
    const h = new Date(item.dt * 1000).getHours();
    if (
      !dayMap[key] ||
      Math.abs(h - 12) <
        Math.abs(new Date(dayMap[key].dt * 1000).getHours() - 12)
    ) {
      dayMap[key] = {
        dt: item.dt,
        temp_max: Math.round(item.main.temp_max),
        temp_min: Math.round(item.main.temp_min),
        condition_code: item.weather[0].id,
        condition: getBanglaCondition(item.weather[0].id),
        pop: item.pop ?? 0,
      };
    }
  }

  return { hourly, daily: Object.values(dayMap).slice(1, 6) };
}

// ── Air Quality ─────────────────────────────────────────────────────────

/** Fetches AQI data — returns null on failure so weather remains unaffected */
export async function fetchAirQuality(
  lat: number,
  lon: number,
): Promise<AirQualityData | null> {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${KEY}`,
    );
    if (!res.ok) return null;
    const d = await res.json();
    return d.list[0] as AirQualityData;
  } catch {
    return null;
  }
}
