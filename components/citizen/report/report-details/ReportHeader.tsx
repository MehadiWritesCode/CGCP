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

// components/citizen/report-details/ReportHeader.tsx
import {
  Calendar,
  MapPin,
  ThumbsUp,
  AlertTriangle,
  EyeOff,
} from "lucide-react";
import { STATUS_CONFIG } from "./constants";
import { getLocale, getT } from "@/lib/i18n/server";
import { dateLocale, tOr } from "@/lib/i18n/translate";
import type { ReportDetail } from "@/lib/schemas/citizen/report-details";

interface ReportHeaderProps {
  report: ReportDetail;
}

export async function ReportHeader({ report }: ReportHeaderProps) {
  const t = await getT();
  const locale = await getLocale();
  const status = STATUS_CONFIG[report.status];
  const categoryLabel = report.sub_category
    ? tOr(t, `category.${report.sub_category}`, report.sub_category)
    : t("category.other");

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-3">
      {/* Badges row */}
      <div className="flex items-center gap-2 flex-wrap">
        <span
          className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${status.bg} ${status.color}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${status.dotColor}`} />
          {tOr(t, `status.${report.status}`, t("common.unknown"))}
        </span>

        {report.is_emergency && (
          <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-red-100 text-red-700 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            {t("rd.emergency")}
          </span>
        )}

        {report.is_anonymous && (
          <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-purple-100 text-purple-700 flex items-center gap-1">
            <EyeOff className="w-3 h-3" />
            {t("rd.anonymous")}
          </span>
        )}
      </div>

      {/* Title */}
      <h1 className="text-lg font-bold text-gray-900 leading-snug">
        {report.title}
      </h1>

      {/* Meta */}
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5 shrink-0" />
          {new Date(report.created_at).toLocaleDateString(dateLocale(locale), {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </span>

        {report.address && (
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            {report.address}
            {report.upazila ? `, ${report.upazila}` : ""}
          </span>
        )}

        <span className="flex items-center gap-1">
          <ThumbsUp className="w-3.5 h-3.5 shrink-0" />
          {t("rd.supports", {
            n: report.upvote_count.toLocaleString(dateLocale(locale)),
          })}
        </span>
      </div>

      {/* Category pill */}
      <div>
        <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">
          {categoryLabel}
        </span>
      </div>
    </div>
  );
}
