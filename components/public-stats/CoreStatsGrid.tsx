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
import { toBanglaNum } from "./config";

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

export function CoreStatsGrid({ stats }: Props) {
  const items = [
    {
      label: "মোট রিপোর্ট",
      value: toBanglaNum(stats.total),
      icon: FileText,
      sub: `এই মাসে ${toBanglaNum(stats.thisMonthTotal)}টি নতুন`,
    },
    {
      label: "সমাধানের হার",
      value: `${toBanglaNum(stats.resolutionRate)}%`,
      icon: CheckCircle,
      sub: `${toBanglaNum(stats.resolved)}টি সমাধান হয়েছে`,
    },
    {
      label: "গড় সমাধান সময়",
      value: `${toBanglaNum(stats.avgResolutionHours)} ঘণ্টা`,
      icon: Clock,
      sub: `${toBanglaNum(stats.pending)}টি অপেক্ষমান`,
    },
    {
      label: "নিবন্ধিত নাগরিক",
      value: toBanglaNum(stats.totalUsers),
      icon: Users,
      sub: "মোট ব্যবহারকারী",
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
