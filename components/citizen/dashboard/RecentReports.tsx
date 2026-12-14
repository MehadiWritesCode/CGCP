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

// components/citizen/dashboard/RecentReports.tsx

import Link from "next/link";
import { FileText, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DashboardReport } from "@/lib/queries/citizen/dashboard";
import { getLocale } from "@/lib/i18n/server";
import { createT, dateLocale, tOr } from "@/lib/i18n/translate";

const statusColor: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  ai_verified: "bg-blue-100 text-blue-700",
  ai_rejected: "bg-red-100 text-red-700",
  assigned: "bg-purple-100 text-purple-700",
  in_progress: "bg-orange-100 text-orange-700",
  resolved: "bg-green-100 text-green-700",
  closed: "bg-gray-100 text-gray-600",
  reopened: "bg-red-100 text-red-700",
};

interface RecentReportsProps {
  reports: DashboardReport[];
}

export async function RecentReports({ reports }: RecentReportsProps) {
  const locale = await getLocale();
  const t = createT(locale);

  return (
    // On mobile: rounded-none, full width, border-x-0
    // On desktop: rounded-xl, border all sides
    <div className="bg-white border-y border-gray-100 md:rounded-xl md:border md:border-gray-100 md:shadow-sm">
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-gray-100">
        <h3 className="font-semibold text-gray-800 text-sm">
          {t("dash.recent")}
        </h3>
        <Link
          href="/report/history"
          className="text-xs text-green-600 hover:underline flex items-center gap-0.5"
        >
          {t("dash.viewAll")} <ChevronRight className="w-3 h-3" />
        </Link>
      </div>

      {!reports || reports.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-sm text-gray-400">{t("dash.noReports")}</p>
          <Link href="/report/new">
            <Button
              variant="outline"
              className="mt-4 text-sm text-green-600 border-green-200"
            >
              {t("dash.firstReport")}
            </Button>
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-gray-50">
          {reports.map((report) => {
            const status = {
              label: tOr(t, `status.${report.status}`, report.status),
              color: statusColor[report.status] ?? "bg-gray-100 text-gray-600",
            };
            return (
              <Link
                key={report.id}
                href={`/report/${report.id}`}
                className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 active:bg-gray-100 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {report.title}
                    </p>
                    {report.is_emergency && (
                      <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-medium shrink-0">
                        {t("dash.emergencyStat")}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className="text-xs text-gray-400">
                      {report.sub_category
                        ? tOr(
                            t,
                            `category.${report.sub_category}`,
                            report.sub_category,
                          )
                        : t("dash.unknown")}
                    </span>
                    <span className="text-gray-200 text-xs">•</span>
                    <span className="text-xs text-gray-400">
                      {new Date(report.created_at).toLocaleDateString(dateLocale(locale))}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-medium ${status.color}`}
                  >
                    {status.label}
                  </span>
                  <ChevronRight className="w-4 h-4 text-gray-300" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
