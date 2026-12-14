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

// components/public-stats/DepartmentPerformance.tsx

import { Building2, Trophy } from "lucide-react";
import type { PublicStats } from "@/lib/schemas/public-stats";
import { getLocale, getT } from "@/lib/i18n/server";
import { localizeDigits, tOr } from "@/lib/i18n/translate";

interface Props {
  topDepartments: PublicStats["topDepartments"];
}

export async function DepartmentPerformance({ topDepartments }: Props) {
  const [t, locale] = await Promise.all([getT(), getLocale()]);
  const n = (v: number) => localizeDigits(v, locale);

  return (
    <div className="bg-white border-y md:border border-gray-200 md:rounded-xl overflow-hidden">
      <div className="px-4 md:px-5 py-3 border-b border-gray-100 flex items-center gap-2">
        <Building2 className="w-3.5 h-3.5 text-green-600" />
        <h3 className="text-sm font-semibold text-gray-700">
          {t("ps.dept.title")}
        </h3>
      </div>

      {topDepartments.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-6">
          {t("ps.noData")}
        </p>
      ) : (
        <div className="divide-y divide-gray-100">
          {topDepartments.map((dept, i) => (
            <div key={dept.id} className="px-4 md:px-5 py-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs gap-2">
                <span className="flex items-center gap-1.5 text-gray-700 min-w-0">
                  {i === 0 ? (
                    <Trophy className="w-3.5 h-3.5 text-yellow-500 shrink-0" />
                  ) : (
                    <span className="text-gray-300 w-4 shrink-0">
                      {n(i + 1)}.
                    </span>
                  )}
                  <span className="truncate font-medium">{dept.name}</span>
                  <span className="text-gray-400 shrink-0">
                    (
                    {tOr(
                      t,
                      `chat.dtype.${dept.type}`,
                      tOr(t, `ps.dept.${dept.type}`, dept.type),
                    )}
                    )
                  </span>
                </span>
                <div className="flex items-center gap-3 text-gray-400 shrink-0">
                  <span>
                    {n(dept.resolved)}/{n(dept.assigned)}
                  </span>
                  <span className="font-semibold text-green-600">
                    {n(dept.resolutionRate)}%
                  </span>
                </div>
              </div>
              <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 rounded-full transition-all"
                  style={{ width: `${dept.resolutionRate}%` }}
                />
              </div>
              <p className="text-[11px] text-gray-400">
                {t("ps.dept.avgTime", { n: n(dept.avgResolutionHours) })}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
