// components/public-stats/ui/TrendPanels.tsx

import { TrendingUp, AlertTriangle } from "lucide-react";
import type { PublicStats } from "@/lib/schemas/public-stats";
import { toBanglaNum, pct } from "./config";

// ── Monthly Trend ─────────────────────────────────────────────────────────────

interface TrendProps {
  stats: Pick<
    PublicStats,
    | "thisMonthTotal"
    | "thisMonthResolved"
    | "lastMonthTotal"
    | "resolutionTrend"
  >;
}

export function MonthlyTrendPanel({ stats }: TrendProps) {
  const up = stats.resolutionTrend >= 0;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <div className="flex items-center gap-2 mb-4">
        <TrendingUp className="w-4 h-4 text-green-600" />
        <h2 className="font-semibold text-gray-800 text-sm">মাসিক তুলনা</h2>
      </div>
      <div className="space-y-3">
        <Row
          label="এই মাসে রিপোর্ট"
          value={`${toBanglaNum(stats.thisMonthTotal)}টি`}
        />
        <Row
          label="গত মাসে রিপোর্ট"
          value={`${toBanglaNum(stats.lastMonthTotal)}টি`}
        />
        <Row
          label="এই মাসে সমাধান"
          value={`${toBanglaNum(stats.thisMonthResolved)}টি`}
          valueClass="text-green-600"
        />
        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
          <span className="text-sm text-gray-600">সমাধান পরিবর্তন</span>
          <span
            className={`font-bold text-sm ${up ? "text-green-600" : "text-red-500"}`}
          >
            {up ? "↑" : "↓"} {toBanglaNum(Math.abs(stats.resolutionTrend))}%
          </span>
        </div>
      </div>
    </div>
  );
}

// ── Emergency Stats ───────────────────────────────────────────────────────────

interface EmergencyProps {
  stats: Pick<PublicStats, "emergency" | "total">;
}

export function EmergencyPanel({ stats }: EmergencyProps) {
  const normal = stats.total - stats.emergency;

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <div className="flex items-center gap-2 mb-4">
        <AlertTriangle className="w-4 h-4 text-red-500" />
        <h2 className="font-semibold text-gray-800 text-sm">
          জরুরি পরিসংখ্যান
        </h2>
      </div>
      <div className="space-y-3">
        <Row
          label="জরুরি রিপোর্ট"
          value={`${toBanglaNum(stats.emergency)}টি`}
          valueClass="text-red-600"
        />
        <Row label="স্বাভাবিক রিপোর্ট" value={`${toBanglaNum(normal)}টি`} />
        <Row
          label="জরুরি অনুপাত"
          value={pct(stats.emergency, stats.total)}
          valueClass="text-orange-600"
        />
        <div className="pt-2 border-t border-gray-100">
          <div className="flex h-3 rounded-full overflow-hidden bg-gray-100">
            <div
              className="bg-red-500 transition-all"
              style={{ width: pct(stats.emergency, stats.total) }}
            />
            <div className="bg-blue-400 flex-1" />
          </div>
          <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
            <Legend color="bg-red-500" label="জরুরি" />
            <Legend color="bg-blue-400" label="স্বাভাবিক" />
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Shared micro-components ───────────────────────────────────────────────────

function Row({
  label,
  value,
  valueClass = "text-gray-900",
}: {
  label: string;
  value: string;
  valueClass?: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-gray-600">{label}</span>
      <span className={`font-bold ${valueClass}`}>{value}</span>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className={`w-2 h-2 rounded-full ${color} inline-block`} />
      {label}
    </span>
  );
}
