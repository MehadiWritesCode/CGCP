import { CloudRain, Sun, Cloud, CloudSnow, Zap } from "lucide-react";

// ── Weather icon ────────────────────────────────────────────────────────

interface WeatherIconProps {
  code: number;
  size?: number;
}

/** Renders a Lucide icon that matches the given OpenWeatherMap condition code */
export function WeatherIcon({ code, size = 6 }: WeatherIconProps) {
  const cls = `w-${size} h-${size}`;
  if (code >= 200 && code < 300) return <Zap className={cls} style={{ color: "#f59e0b" }} />;
  if (code >= 300 && code < 600) return <CloudRain className={cls} style={{ color: "#3b82f6" }} />;
  if (code >= 600 && code < 700) return <CloudSnow className={cls} style={{ color: "#93c5fd" }} />;
  if (code === 800) return <Sun className={cls} style={{ color: "#f59e0b" }} />;
  return <Cloud className={cls} style={{ color: "#6b7280" }} />;
}

// ── Rain probability bar ────────────────────────────────────────────────

interface RainBarProps {
  value: number; // 0–100
}

/** Thin progress bar that changes colour based on precipitation probability */
export function RainBar({ value }: RainBarProps) {
  const color = value >= 80 ? "#ef4444" : value >= 50 ? "#f59e0b" : "#3b82f6";
  return (
    <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden">
      <div
        className="h-full rounded-full transition-all duration-700"
        style={{ width: `${Math.min(100, value)}%`, backgroundColor: color }}
      />
    </div>
  );
}
