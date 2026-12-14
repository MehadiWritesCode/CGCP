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

// components/citizen/report/report-history/ReportHistoryItem.tsx

"use client";

import Link from "next/link";
import { ChevronRight, AlertTriangle, EyeOff } from "lucide-react";
import type { ReportHistoryRow } from "@/lib/schemas/citizen/report-history";
import { useLocale, useT } from "@/lib/i18n/client";
import { dateLocale, tOr } from "@/lib/i18n/translate";
import {
  STATUS_CONFIG,
  FALLBACK_STATUS_CONFIG,
  SUB_CATEGORY_EMOJI,
  FALLBACK_EMOJI,
} from "./config";

/** Presentational row — safe to render from both server and client components. */
export function ReportHistoryItem({ report }: { report: ReportHistoryRow }) {
  const t = useT();
  const locale = useLocale();
  const status =
    STATUS_CONFIG[report.status as keyof typeof STATUS_CONFIG] ??
    FALLBACK_STATUS_CONFIG;

  // sub_category is the leaf value (e.g. "road_damage"), not the parent
  const subCat = report.sub_category;
  const emoji = subCat
    ? (SUB_CATEGORY_EMOJI[subCat] ?? FALLBACK_EMOJI)
    : FALLBACK_EMOJI;
  const catLabel = subCat
    ? tOr(t, `category.${subCat}`, subCat)
    : t("category.other");
  const statusLabel = tOr(t, `status.${report.status}`, t("common.unknown"));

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
            {new Date(report.created_at).toLocaleDateString(dateLocale(locale))}
          </span>
        </div>
      </div>

      {/* Status + Arrow */}
      <div className="flex items-center gap-2 shrink-0">
        <span
          className={`text-xs px-2 py-1 rounded-full font-medium ${status.bg} ${status.color}`}
        >
          {statusLabel}
        </span>
        <ChevronRight className="w-4 h-4 text-gray-300" />
      </div>
    </Link>
  );
}
