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

// components/citizen/dashboard/StatsGrid.tsx

import { FileText, Clock, CheckCircle, AlertTriangle } from "lucide-react";
import type { DashboardStats } from "@/lib/queries/citizen/dashboard";
import { getT } from "@/lib/i18n/server";

interface StatsGridProps {
  stats: DashboardStats;
}

const statConfig = [
  {
    key: "total" as const,
    labelKey: "stats.total" as const,
    icon: FileText,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    key: "pending" as const,
    labelKey: "status.pending" as const,
    icon: Clock,
    color: "text-yellow-600",
    bg: "bg-yellow-50",
  },
  {
    key: "resolved" as const,
    labelKey: "stats.resolved" as const,
    icon: CheckCircle,
    color: "text-green-600",
    bg: "bg-green-50",
  },
  {
    key: "emergency" as const,
    labelKey: "dash.emergencyStat" as const,
    icon: AlertTriangle,
    color: "text-red-600",
    bg: "bg-red-50",
  },
];

export async function StatsGrid({ stats }: StatsGridProps) {
  const t = await getT();

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {statConfig.map((stat) => (
        <div
          key={stat.key}
          className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3 shadow-sm"
        >
          <div className={`${stat.bg} p-2.5 rounded-lg shrink-0`}>
            <stat.icon className={`w-5 h-5 ${stat.color}`} />
          </div>
          <div className="min-w-0">
            <p className="text-2xl font-bold text-gray-900 leading-none">
              {stats[stat.key]}
            </p>
            <p className="text-xs text-gray-500 mt-1 leading-tight">
              {t(stat.labelKey)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
