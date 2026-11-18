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

// components/public-stats/CategoryCharts.tsx

import { BarChart3 } from "lucide-react";
import type { PublicStats } from "@/lib/schemas/public-stats";
import { CATEGORY_LABELS, PARENT_LABELS, toBanglaNum, pct } from "./config";

interface ParentProps {
  parentCounts: PublicStats["parentCounts"];
  total: number;
}

export function ParentCategoryBreakdown({ parentCounts, total }: ParentProps) {
  return (
    <div className="bg-white border-y md:border border-gray-200 md:rounded-xl overflow-hidden">
      <div className="px-4 md:px-5 py-3 border-b border-gray-100">
        <h3 className="text-sm font-semibold text-gray-700">
          প্রধান বিভাগ অনুযায়ী
        </h3>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 divide-x divide-y divide-gray-100">
        {Object.entries(PARENT_LABELS).map(([key, val]) => {
          const count = parentCounts[key] ?? 0;
          return (
            <div key={key} className="p-3 md:p-4 text-center">
              <p className="text-lg mb-1">{val.emoji}</p>
              <p className="text-base font-bold text-gray-900">
                {toBanglaNum(count)}
              </p>
              <p className="text-[10px] text-gray-400 mt-0.5 leading-tight">
                {val.label}
              </p>
              <p className="text-[10px] font-medium text-green-600 mt-1">
                {pct(count, total)}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface TopCatProps {
  topCategories: PublicStats["topCategories"];
  total: number;
}

export function TopCategoriesChart({ topCategories, total }: TopCatProps) {
  const maxCount = Math.max(...topCategories.map((c) => c.count), 1);

  return (
    <div className="bg-white border-y md:border border-gray-200 md:rounded-xl overflow-hidden">
      <div className="px-4 md:px-5 py-3 border-b border-gray-100 flex items-center gap-2">
        <BarChart3 className="w-3.5 h-3.5 text-green-600" />
        <h3 className="text-sm font-semibold text-gray-700">
          শীর্ষ ১০ সমস্যার ধরন
        </h3>
      </div>

      {topCategories.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-8">
          এখনো কোনো রিপোর্ট নেই
        </p>
      ) : (
        <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-gray-100">
          {topCategories.map(({ key, count }, i) => (
            <div key={key} className="px-4 md:px-5 py-3 space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-[11px] text-gray-300 w-4 shrink-0">
                    {toBanglaNum(i + 1)}.
                  </span>
                  <span className="text-xs text-gray-700 truncate">
                    {CATEGORY_LABELS[key] ?? key}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0 text-[11px] text-gray-400">
                  <span className="font-medium text-gray-700">
                    {toBanglaNum(count)}
                  </span>
                  <span>{pct(count, total)}</span>
                </div>
              </div>
              <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 rounded-full transition-all"
                  style={{ width: `${(count / maxCount) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
