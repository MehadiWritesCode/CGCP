/*
 * CGCP - Citizen-Government Connect Platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

// components/public-stats/TrendPanels.tsx

import { TrendingUp, TrendingDown, AlertTriangle } from "lucide-react";
import type { PublicStats } from "@/lib/schemas/public-stats";
import { toBanglaNum, pct } from "./config";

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
  const TrendIcon = up ? TrendingUp : TrendingDown;

  return (
    <div className="bg-white border-y md:border border-gray-200 md:rounded-xl -mx-0 md:mx-0 p-4 md:p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-700">মাসিক তুলনা</h3>
        <div className="flex items-center gap-1.5">
          <TrendIcon
            className={`w-3.5 h-3.5 ${up ? "text-green-500" : "text-red-400"}`}
          />
          <span
            className={`text-xs font-semibold ${up ? "text-green-600" : "text-red-500"}`}
          >
            {up ? "+" : "-"}
            {toBanglaNum(Math.abs(stats.resolutionTrend))}%
          </span>
        </div>
      </div>

      <div className="divide-y divide-gray-100">
        <Row
          label="এই মাসে রিপোর্ট"
          value={`${toBanglaNum(stats.thisMonthTotal)}টি`}
        />
        <Row
          label="গত মাসে রিপোর্ট"
          value={`${toBanglaNum(stats.lastMonthTotal)}টি`}
          dimmed
        />
        <Row
          label="এই মাসে সমাধান"
          value={`${toBanglaNum(stats.thisMonthResolved)}টি`}
        />
      </div>

      <div className="mt-4 space-y-1.5">
        <div className="flex justify-between text-[11px] text-gray-400">
          <span>সমাধান অগ্রগতি</span>
          <span>{pct(stats.thisMonthResolved, stats.thisMonthTotal)}</span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-green-500 rounded-full transition-all"
            style={{
              width: pct(stats.thisMonthResolved, stats.thisMonthTotal),
            }}
          />
        </div>
      </div>
    </div>
  );
}

interface EmergencyProps {
  stats: Pick<PublicStats, "emergency" | "total">;
}

export function EmergencyPanel({ stats }: EmergencyProps) {
  const normal = stats.total - stats.emergency;
  const emergencyPct =
    stats.total > 0 ? (stats.emergency / stats.total) * 100 : 0;

  return (
    <div className="bg-white border-y md:border border-gray-200 md:rounded-xl -mx-0 md:mx-0 p-4 md:p-5">
      <div className="flex items-center gap-2 mb-4">
        <AlertTriangle className="w-4 h-4 text-orange-400" />
        <h3 className="text-sm font-semibold text-gray-700">
          জরুরি পরিসংখ্যান
        </h3>
      </div>

      <div className="divide-y divide-gray-100">
        <Row
          label="জরুরি রিপোর্ট"
          value={`${toBanglaNum(stats.emergency)}টি`}
        />
        <Row
          label="স্বাভাবিক রিপোর্ট"
          value={`${toBanglaNum(normal)}টি`}
          dimmed
        />
        <Row label="জরুরি অনুপাত" value={pct(stats.emergency, stats.total)} />
      </div>

      <div className="mt-4 space-y-1.5">
        <div className="flex justify-between text-[11px] text-gray-400">
          <span>জরুরি বনাম মোট</span>
          <span>{pct(stats.emergency, stats.total)}</span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-orange-400 rounded-full transition-all"
            style={{ width: `${Math.min(emergencyPct, 100)}%` }}
          />
        </div>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  dimmed = false,
}: {
  label: string;
  value: string;
  dimmed?: boolean;
}) {
  return (
    <div className="flex items-center justify-between py-2.5">
      <span className="text-xs text-gray-500">{label}</span>
      <span
        className={`text-sm font-semibold ${dimmed ? "text-gray-400" : "text-gray-800"}`}
      >
        {value}
      </span>
    </div>
  );
}
