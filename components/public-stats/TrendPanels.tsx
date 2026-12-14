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
import { getLocale, getT } from "@/lib/i18n/server";
import { localizeDigits } from "@/lib/i18n/translate";
import { pct } from "./config";

interface TrendProps {
  stats: Pick<
    PublicStats,
    | "thisMonthTotal"
    | "thisMonthResolved"
    | "lastMonthTotal"
    | "resolutionTrend"
  >;
}

export async function MonthlyTrendPanel({ stats }: TrendProps) {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const n = (v: number) => localizeDigits(v, locale);
  const count = (v: number) => t("common.countUnit", { n: n(v) });
  const up = stats.resolutionTrend >= 0;
  const TrendIcon = up ? TrendingUp : TrendingDown;

  return (
    <div className="bg-white border-y md:border border-gray-200 md:rounded-xl -mx-0 md:mx-0 p-4 md:p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-semibold text-gray-700">
          {t("ps.trend.title")}
        </h3>
        <div className="flex items-center gap-1.5">
          <TrendIcon
            className={`w-3.5 h-3.5 ${up ? "text-green-500" : "text-red-400"}`}
          />
          <span
            className={`text-xs font-semibold ${up ? "text-green-600" : "text-red-500"}`}
          >
            {up ? "+" : "-"}
            {n(Math.abs(stats.resolutionTrend))}%
          </span>
        </div>
      </div>

      <div className="divide-y divide-gray-100">
        <Row
          label={t("ps.trend.thisMonth")}
          value={count(stats.thisMonthTotal)}
        />
        <Row
          label={t("ps.trend.lastMonth")}
          value={count(stats.lastMonthTotal)}
          dimmed
        />
        <Row
          label={t("ps.trend.thisMonthResolved")}
          value={count(stats.thisMonthResolved)}
        />
      </div>

      <div className="mt-4 space-y-1.5">
        <div className="flex justify-between text-[11px] text-gray-400">
          <span>{t("ps.trend.progress")}</span>
          <span>
            {pct(stats.thisMonthResolved, stats.thisMonthTotal, locale)}
          </span>
        </div>
        <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-green-500 rounded-full transition-all"
            style={{
              width: pct(stats.thisMonthResolved, stats.thisMonthTotal, "en"),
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

export async function EmergencyPanel({ stats }: EmergencyProps) {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const n = (v: number) => localizeDigits(v, locale);
  const count = (v: number) => t("common.countUnit", { n: n(v) });
  const normal = stats.total - stats.emergency;
  const emergencyPct =
    stats.total > 0 ? (stats.emergency / stats.total) * 100 : 0;

  return (
    <div className="bg-white border-y md:border border-gray-200 md:rounded-xl -mx-0 md:mx-0 p-4 md:p-5">
      <div className="flex items-center gap-2 mb-4">
        <AlertTriangle className="w-4 h-4 text-orange-400" />
        <h3 className="text-sm font-semibold text-gray-700">
          {t("ps.em.title")}
        </h3>
      </div>

      <div className="divide-y divide-gray-100">
        <Row label={t("ps.em.emergency")} value={count(stats.emergency)} />
        <Row label={t("ps.em.normal")} value={count(normal)} dimmed />
        <Row
          label={t("ps.em.ratio")}
          value={pct(stats.emergency, stats.total, locale)}
        />
      </div>

      <div className="mt-4 space-y-1.5">
        <div className="flex justify-between text-[11px] text-gray-400">
          <span>{t("ps.em.vs")}</span>
          <span>{pct(stats.emergency, stats.total, locale)}</span>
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
