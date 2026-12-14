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

// components/public-stats/CoreStatsGrid.tsx

import { FileText, CheckCircle, Clock, Users } from "lucide-react";
import type { PublicStats } from "@/lib/schemas/public-stats";
import { getLocale, getT } from "@/lib/i18n/server";
import { localizeDigits } from "@/lib/i18n/translate";

interface Props {
  stats: Pick<
    PublicStats,
    | "total"
    | "resolved"
    | "pending"
    | "resolutionRate"
    | "avgResolutionHours"
    | "totalUsers"
    | "thisMonthTotal"
  >;
}

export async function CoreStatsGrid({ stats }: Props) {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const n = (v: number) => localizeDigits(v, locale);

  const items = [
    {
      label: t("stats.total"),
      value: n(stats.total),
      icon: FileText,
      sub: t("ps.core.newThisMonth", { n: n(stats.thisMonthTotal) }),
    },
    {
      label: t("stats.rate"),
      value: `${n(stats.resolutionRate)}%`,
      icon: CheckCircle,
      sub: t("ps.core.resolvedCount", { n: n(stats.resolved) }),
    },
    {
      label: t("ps.core.avgTime"),
      value: t("ps.core.hours", { n: n(stats.avgResolutionHours) }),
      icon: Clock,
      sub: t("ps.core.pendingCount", { n: n(stats.pending) }),
    },
    {
      label: t("stats.citizens"),
      value: n(stats.totalUsers),
      icon: Users,
      sub: t("ps.core.totalUsers"),
    },
  ] as const;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-y md:divide-y-0 divide-gray-200 border-y md:border border-gray-200 md:rounded-xl overflow-hidden bg-white -mx-0 md:mx-0">
      {items.map((stat) => (
        <div key={stat.label} className="p-4 md:p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-[10px] font-medium text-gray-400 uppercase tracking-wide">
              {stat.label}
            </span>
            <stat.icon className="w-3.5 h-3.5 text-green-500" />
          </div>
          <p className="text-2xl md:text-3xl font-bold text-gray-900 leading-none mb-1">
            {stat.value}
          </p>
          <p className="text-[11px] text-gray-400">{stat.sub}</p>
        </div>
      ))}
    </div>
  );
}
