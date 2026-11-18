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

// components/citizen/report/report-history/ReportHistoryList.tsx

import Link from "next/link";
import { ChevronRight, AlertTriangle, EyeOff, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ReportHistoryRow } from "@/lib/schemas/citizen/report-history";
import {
  STATUS_CONFIG,
  FALLBACK_STATUS_CONFIG,
  SUB_CATEGORY_LABEL,
  SUB_CATEGORY_EMOJI,
  FALLBACK_EMOJI,
} from "./config";

interface Props {
  reports: ReportHistoryRow[];
  total: number;
}

export function ReportHistoryList({ reports, total }: Props) {
  if (reports.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-100">
        <div className="px-4 py-3.5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800 text-sm">
            সব রিপোর্ট (০টি)
          </h2>
        </div>
        <div className="text-center py-16">
          <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-3">
            <Search className="w-6 h-6 text-gray-300" />
          </div>
          <p className="text-sm text-gray-400">এখনো কোনো রিপোর্ট নেই</p>
          <Link href="/report/new">
            <Button
              variant="outline"
              className="mt-4 text-sm text-green-600 border-green-200"
            >
              প্রথম রিপোর্ট করুন
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100">
      <div className="px-4 py-3.5 border-b border-gray-100 flex items-center justify-between">
        <h2 className="font-semibold text-gray-800 text-sm">
          সব রিপোর্ট ({total}টি)
        </h2>
      </div>

      <div className="divide-y divide-gray-50">
        {reports.map((report) => {
          const status =
            STATUS_CONFIG[report.status as keyof typeof STATUS_CONFIG] ??
            FALLBACK_STATUS_CONFIG;

          // sub_category is the leaf value (e.g. "road_damage"), not the parent
          const subCat = report.sub_category;
          const emoji = subCat
            ? (SUB_CATEGORY_EMOJI[subCat] ?? FALLBACK_EMOJI)
            : FALLBACK_EMOJI;
          const catLabel = subCat
            ? (SUB_CATEGORY_LABEL[subCat] ?? subCat)
            : "অন্যান্য";

          return (
            <Link
              key={report.id}
              href={`/report/${report.id}`}
              className="flex items-center gap-3 px-4 py-4 hover:bg-gray-50 transition-colors"
            >
              {/* Category Icon */}
              <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center shrink-0 text-xl">
                {emoji}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap mb-1">
                  <p className="text-sm font-medium text-gray-900 truncate">
                    {report.title}
                  </p>
                  {report.is_emergency && (
                    <AlertTriangle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                  )}
                  {report.is_anonymous && (
                    <EyeOff className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-gray-400">{catLabel}</span>
                  {report.address && (
                    <>
                      <span className="text-gray-200">•</span>
                      <span className="text-xs text-gray-400 truncate max-w-32">
                        {report.address}
                      </span>
                    </>
                  )}
                  <span className="text-gray-200">•</span>
                  <span className="text-xs text-gray-400">
                    {new Date(report.created_at).toLocaleDateString("bn-BD")}
                  </span>
                </div>
              </div>

              {/* Status + Arrow */}
              <div className="flex items-center gap-2 shrink-0">
                <span
                  className={`text-xs px-2 py-1 rounded-full font-medium ${status.bg} ${status.color}`}
                >
                  {status.label}
                </span>
                <ChevronRight className="w-4 h-4 text-gray-300" />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
