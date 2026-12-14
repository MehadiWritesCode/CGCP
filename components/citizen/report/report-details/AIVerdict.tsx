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

// components/citizen/report-details/AIVerdict.tsx
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { getLocale, getT } from "@/lib/i18n/server";
import { dateLocale, localizeDigits } from "@/lib/i18n/translate";
import type { ReportDetail } from "@/lib/schemas/citizen/report-details";

interface AIVerdictProps {
  report: Pick<
    ReportDetail,
    | "ai_verdict"
    | "ai_verified"
    | "ai_confidence_score"
    | "ai_checked_at"
    | "matched_report"
  >;
}

export async function AIVerdict({ report }: AIVerdictProps) {
  if (!report.ai_verdict) return null;
  const t = await getT();
  const locale = await getLocale();

  const isVerified = report.ai_verified === true;
  const isRejected = report.ai_verified === false;

  const styles = isVerified
    ? {
        wrap: "bg-blue-50 border-blue-200",
        title: "text-blue-700",
        body: "text-blue-700",
      }
    : isRejected
      ? {
          wrap: "bg-red-50 border-red-200",
          title: "text-red-700",
          body: "text-red-600",
        }
      : {
          wrap: "bg-gray-50 border-gray-200",
          title: "text-gray-700",
          body: "text-gray-600",
        };

  return (
    <div className={`rounded-xl border p-4 space-y-2 ${styles.wrap}`}>
      <div className="flex items-center justify-between flex-wrap gap-2">
        <p
          className={`text-xs font-semibold flex items-center gap-1 ${styles.title}`}
        >
          {t("rd.aiAnalysis")}
          {isVerified && (
            <span className="ml-1 bg-blue-200 text-blue-800 text-[10px] px-1.5 py-0.5 rounded-full">
              {t("rd.verified")}
            </span>
          )}
          {isRejected && (
            <span className="ml-1 bg-red-200 text-red-800 text-[10px] px-1.5 py-0.5 rounded-full">
              {t("rd.rejected")}
            </span>
          )}
        </p>

        {report.ai_confidence_score != null && (
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-20 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${isVerified ? "bg-blue-500" : "bg-red-400"}`}
                style={{ width: `${report.ai_confidence_score}%` }}
              />
            </div>
            <span className="text-[11px] text-gray-400">
              {t("rd.confidence", {
                n: localizeDigits(report.ai_confidence_score, locale),
              })}
            </span>
          </div>
        )}
      </div>

      <p className={`text-sm leading-relaxed ${styles.body}`}>
        {report.ai_verdict}
      </p>

      {report.matched_report && (
        <Link
          href={`/report/${report.matched_report.id}`}
          className="flex items-center justify-between gap-2 bg-white/70 hover:bg-white border border-red-200 rounded-lg px-3 py-2 transition-colors"
        >
          <div className="min-w-0">
            <p className="text-[11px] text-gray-400">{t("rd.original")}</p>
            <p className="text-sm font-medium text-gray-800 truncate">
              {report.matched_report.title}
            </p>
            <p className="text-[11px] text-gray-400">
              {t("rd.reporter", { name: report.matched_report.reporter_name })}
            </p>
          </div>
          <ExternalLink className="w-4 h-4 text-gray-400 shrink-0" />
        </Link>
      )}

      {report.ai_checked_at && (
        <p className="text-[11px] text-gray-400">
          {new Date(report.ai_checked_at).toLocaleString(dateLocale(locale), {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      )}
    </div>
  );
}
