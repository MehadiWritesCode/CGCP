// ── Weather data types ──────────────────────────────────────────────────

export interface WeatherData {
  district: string;
  temp: number;
  feels_like: number;
  temp_min: number;
  temp_max: number;
  humidity: number;
  wind_speed: number;
  wind_deg: number;
  visibility: number;
  pressure: number;
  condition: string;
  condition_code: number;
  sunrise: number;
  sunset: number;
  clouds: number;
  rain_1h: number;
}

export interface HourlyItem {
  dt: number;
  temp: number;
  condition_code: number;
  condition: string;
  pop: number;
  rain: number;
}

export interface DailyItem {
  dt: number;
  temp_max: number;
  temp_min: number;
  condition_code: number;
  condition: string;
  pop: number;
}

export type RainLevel = "safe" | "warn" | "danger";

export interface RainInfo {
  msg: string;
  level: RainLevel;
}
