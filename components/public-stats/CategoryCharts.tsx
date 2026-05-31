/**
 * components/public-stats/ui/CategoryCharts.tsx
 */

import { BarChart3 } from "lucide-react";
import type { PublicStats } from "@/lib/schemas/public-stats";
import { CATEGORY_LABELS, PARENT_LABELS, toBanglaNum, pct } from "./config";

// ── Parent category grid ──────────────────────────────────────────────────────

interface ParentProps {
  parentCounts: PublicStats["parentCounts"];
  total: number;
}

export function ParentCategoryBreakdown({ parentCounts, total }: ParentProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <div className="flex items-center gap-2 mb-5">
        <BarChart3 className="w-4 h-4 text-green-600" />
        <h2 className="font-semibold text-gray-800">প্রধান বিভাগ অনুযায়ী</h2>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-7 gap-3">
        {Object.entries(PARENT_LABELS).map(([key, val]) => {
          const count = parentCounts[key] ?? 0;
          return (
            <div key={key} className="text-center space-y-2">
              <div className="text-2xl">{val.emoji}</div>
              <div className="text-lg font-bold text-gray-900">
                {toBanglaNum(count)}
              </div>
              <div className="text-xs text-gray-500">{val.label}</div>
              <div className="text-xs font-medium text-green-600">
                {pct(count, total)}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Top 10 sub-categories bar chart ──────────────────────────────────────────

interface TopCatProps {
  topCategories: PublicStats["topCategories"];
  total: number;
}

export function TopCategoriesChart({ topCategories, total }: TopCatProps) {
  const maxCount = Math.max(...topCategories.map((c) => c.count), 1);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <div className="flex items-center gap-2 mb-5">
        <BarChart3 className="w-4 h-4 text-blue-600" />
        <h2 className="font-semibold text-gray-800">শীর্ষ ১০ সমস্যার ধরন</h2>
      </div>
      {topCategories.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-8">
          এখনো কোনো রিপোর্ট নেই
        </p>
      ) : (
        <div className="space-y-3">
          {topCategories.map(({ key, count }, i) => (
            <div key={key} className="flex items-center gap-3">
              <span className="text-xs text-gray-400 w-4 shrink-0">
                {toBanglaNum(i + 1)}
              </span>
              <span className="text-sm text-gray-700 w-32 shrink-0 truncate">
                {CATEGORY_LABELS[key] ?? key}
              </span>
              <div className="flex-1 bg-gray-100 rounded-full h-2.5">
                <div
                  className="bg-green-500 h-2.5 rounded-full transition-all"
                  style={{ width: `${(count / maxCount) * 100}%` }}
                />
              </div>
              <span className="text-xs font-medium text-gray-700 w-8 text-right shrink-0">
                {toBanglaNum(count)}
              </span>
              <span className="text-xs text-gray-400 w-10 text-right shrink-0">
                {pct(count, total)}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
