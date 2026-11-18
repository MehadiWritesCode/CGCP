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

// components/public-stats/ComplaintsPanel.tsx

import { FileWarning } from "lucide-react";
import type { PublicStats } from "@/lib/schemas/public-stats";
import { toBanglaNum } from "./config";

interface Props {
  complaintStats: PublicStats["complaintStats"];
}

const STATUS_LABELS: {
  key: "submitted" | "underReview" | "resolved" | "rejected";
  label: string;
  color: string;
}[] = [
  { key: "submitted", label: "দাখিলকৃত", color: "bg-blue-400" },
  { key: "underReview", label: "পর্যালোচনাধীন", color: "bg-amber-400" },
  { key: "resolved", label: "সমাধানকৃত", color: "bg-green-500" },
  { key: "rejected", label: "প্রত্যাখ্যাত", color: "bg-red-400" },
];

export function ComplaintsPanel({ complaintStats }: Props) {
  const { total } = complaintStats;

  return (
    <div className="bg-white border-y md:border border-gray-200 md:rounded-xl overflow-hidden">
      <div className="px-4 md:px-5 py-3 border-b border-gray-100 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <FileWarning className="w-3.5 h-3.5 text-green-600" />
          <h3 className="text-sm font-semibold text-gray-700">
            বিভাগের বিরুদ্ধে অভিযোগ
          </h3>
        </div>
        <span className="text-xs text-gray-400">মোট {toBanglaNum(total)}</span>
      </div>

      {total === 0 ? (
        <p className="text-sm text-gray-400 text-center py-6">
          কোনো অভিযোগ নেই
        </p>
      ) : (
        <>
          <div className="px-4 md:px-5 py-3 space-y-2">
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden flex">
              {STATUS_LABELS.map(({ key, color }) => (
                <div
                  key={key}
                  className={`${color} h-full`}
                  style={{ width: `${(complaintStats[key] / total) * 100}%` }}
                />
              ))}
            </div>
            <div className="flex flex-wrap gap-3 text-[11px] text-gray-400">
              {STATUS_LABELS.map(({ key, label, color }) => (
                <span key={key} className="flex items-center gap-1">
                  <span
                    className={`w-2 h-2 rounded-full ${color} inline-block`}
                  />
                  {label} {toBanglaNum(complaintStats[key])}
                </span>
              ))}
            </div>
          </div>

          {complaintStats.topDepartments.length > 0 && (
            <div className="divide-y divide-gray-100 border-t border-gray-100">
              {complaintStats.topDepartments.map(({ name, count }, i) => (
                <div
                  key={name}
                  className="px-4 md:px-5 py-2.5 flex items-center justify-between text-xs"
                >
                  <span className="flex items-center gap-1.5 text-gray-600">
                    <span className="text-gray-300 w-4 shrink-0">
                      {toBanglaNum(i + 1)}.
                    </span>
                    {name}
                  </span>
                  <span className="text-gray-400">
                    {toBanglaNum(count)} টি অভিযোগ
                  </span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
