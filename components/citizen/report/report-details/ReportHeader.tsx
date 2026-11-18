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
import { STATUS_CONFIG, CATEGORY_LABEL } from "./constants";
import type { ReportDetail } from "@/lib/schemas/citizen/report-details";

interface ReportHeaderProps {
  report: ReportDetail;
}

export function ReportHeader({ report }: ReportHeaderProps) {
  const status = STATUS_CONFIG[report.status];
  const categoryLabel = report.sub_category
    ? (CATEGORY_LABEL[report.sub_category as keyof typeof CATEGORY_LABEL] ??
      report.sub_category)
    : "অন্যান্য";

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-3">
      {/* Badges row */}
      <div className="flex items-center gap-2 flex-wrap">
        <span
          className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${status.bg} ${status.color}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${status.dotColor}`} />
          {status.label}
        </span>

        {report.is_emergency && (
          <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-red-100 text-red-700 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            জরুরি
          </span>
        )}

        {report.is_anonymous && (
          <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-purple-100 text-purple-700 flex items-center gap-1">
            <EyeOff className="w-3 h-3" />
            গোপন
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
          {new Date(report.created_at).toLocaleDateString("bn-BD", {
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
          {report.upvote_count.toLocaleString("bn-BD")} সমর্থন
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
