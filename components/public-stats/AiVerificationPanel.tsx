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

// components/public-stats/AIVerificationPanel.tsx

import { ShieldCheck, ShieldAlert, ShieldQuestion } from "lucide-react";
import type { PublicStats } from "@/lib/schemas/public-stats";
import { getLocale, getT } from "@/lib/i18n/server";
import { localizeDigits } from "@/lib/i18n/translate";
import { pct } from "./config";

interface Props {
  aiStats: PublicStats["aiStats"];
  total: number;
}

export async function AIVerificationPanel({ aiStats, total }: Props) {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const n = (v: number) => localizeDigits(v, locale);
  const { verified, rejected, unchecked, avgConfidence } = aiStats;
  const maxCount = Math.max(verified, rejected, unchecked, 1);

  const rows = [
    {
      label: t("ps.ai.verified"),
      count: verified,
      icon: ShieldCheck,
      color: "text-green-600",
      bar: "bg-green-500",
    },
    {
      label: t("ps.ai.rejected"),
      count: rejected,
      icon: ShieldAlert,
      color: "text-red-500",
      bar: "bg-red-400",
    },
    {
      label: t("ps.ai.unchecked"),
      count: unchecked,
      icon: ShieldQuestion,
      color: "text-gray-400",
      bar: "bg-gray-300",
    },
  ];

  return (
    <div className="bg-white border-y md:border border-gray-200 md:rounded-xl overflow-hidden">
      <div className="px-4 md:px-5 py-3 border-b border-gray-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-3.5 h-3.5 text-green-600" />
          <h3 className="text-sm font-semibold text-gray-700">
            {t("ps.ai.title")}
          </h3>
        </div>
        <span className="text-xs text-gray-400">
          {t("ps.ai.avgConfidence", { n: n(avgConfidence) })}
        </span>
      </div>

      <div className="divide-y divide-gray-100">
        {rows.map(({ label, count, icon: Icon, color, bar }) => (
          <div key={label} className="px-4 md:px-5 py-3 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="flex items-center gap-1.5 text-gray-600">
                <Icon className={`w-3.5 h-3.5 ${color}`} />
                {label}
              </span>
              <div className="flex items-center gap-3 text-gray-400">
                <span className="font-medium text-gray-700">{n(count)}</span>
                <span>{pct(count, total, locale)}</span>
              </div>
            </div>
            <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${bar}`}
                style={{ width: `${(count / maxCount) * 100}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
