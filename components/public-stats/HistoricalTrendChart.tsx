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

// components/public-stats/HistoricalTrendChart.tsx

import { LineChart } from "lucide-react";
import type { PublicStats } from "@/lib/schemas/public-stats";
import { getLocale, getT } from "@/lib/i18n/server";
import { dateLocale, localizeDigits } from "@/lib/i18n/translate";

interface Props {
  historicalTrend: PublicStats["historicalTrend"];
}

function formatMonth(dateStr: string, locale: string): string {
  // snapshot_date is a calendar date, so format it in UTC to avoid month drift
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    timeZone: "UTC",
  }).format(new Date(dateStr));
}

export async function HistoricalTrendChart({ historicalTrend }: Props) {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const fmtLocale = dateLocale(locale);

  if (historicalTrend.length === 0) {
    return (
      <div className="bg-white border-y md:border border-gray-200 md:rounded-xl overflow-hidden">
        <div className="px-4 md:px-5 py-3 border-b border-gray-100 flex items-center gap-2">
          <LineChart className="w-3.5 h-3.5 text-green-600" />
          <h3 className="text-sm font-semibold text-gray-700">
            {t("ps.hist.title")}
          </h3>
        </div>
        <p className="text-sm text-gray-400 text-center py-6">
          {t("ps.hist.empty")}
        </p>
      </div>
    );
  }

  const maxTotal = Math.max(...historicalTrend.map((s) => s.total), 1);

  return (
    <div className="bg-white border-y md:border border-gray-200 md:rounded-xl overflow-hidden">
      <div className="px-4 md:px-5 py-3 border-b border-gray-100 flex items-center gap-2">
        <LineChart className="w-3.5 h-3.5 text-green-600" />
        <h3 className="text-sm font-semibold text-gray-700">
          {t("ps.hist.titleMonths", {
            n: localizeDigits(historicalTrend.length, locale),
          })}
        </h3>
      </div>

      <div className="px-4 md:px-5 py-4">
        <div className="flex items-end gap-1.5 md:gap-2 h-32 md:h-40">
          {historicalTrend.map((snap, i) => (
            <div
              key={`${snap.date}-${i}`}
              className="flex-1 flex flex-col items-center gap-1 min-w-0"
            >
              <div className="w-full flex items-end gap-0.5 h-full">
                <div
                  className="flex-1 bg-green-100 rounded-t transition-all"
                  style={{ height: `${(snap.total / maxTotal) * 100}%` }}
                />
                <div
                  className="flex-1 bg-green-500 rounded-t transition-all"
                  style={{ height: `${(snap.resolved / maxTotal) * 100}%` }}
                />
              </div>
              <span className="text-[10px] text-gray-400 truncate w-full text-center">
                {formatMonth(snap.date, fmtLocale)}
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center gap-4 mt-3 text-[11px] text-gray-400">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-100 inline-block" />
            {t("stats.total")}
          </span>
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
            {t("ps.resolved")}
          </span>
        </div>
      </div>
    </div>
  );
}
