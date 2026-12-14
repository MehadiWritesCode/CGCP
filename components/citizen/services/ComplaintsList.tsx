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

import { FilePlus } from "lucide-react";
import type { Complaint, Department } from "./types";
import { useLocale, useT } from "@/lib/i18n/client";
import { dateLocale, localizeDigits, tOr } from "@/lib/i18n/translate";
import { statusConfig } from "./types";

interface ComplaintsListProps {
  complaints: Complaint[];
  departments: Department[];
  onNewComplaint: () => void;
}

export function ComplaintsList({
  complaints,
  departments,
  onNewComplaint,
}: ComplaintsListProps) {
  const t = useT();
  const locale = useLocale();
  return (
    <div className="bg-white md:rounded-2xl md:border md:border-gray-100 md:shadow-sm -mx-4 md:mx-0 overflow-hidden">
      <div className="px-4 pt-4 pb-3 border-b border-gray-50 flex items-center justify-between">
        <span className="text-[13px] font-semibold text-gray-800">
          {t("cs.mine")}
        </span>
        <span className="text-[12px] text-gray-400">{t("cs.count", { n: localizeDigits(complaints.length, locale) })}
        </span>
      </div>

      {complaints.length === 0 ? (
        <div className="text-center py-16 px-4">
          <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-3">
            <FilePlus className="w-5 h-5 text-gray-400" />
          </div>
          <p className="text-[13px] text-gray-500 mb-4">{t("cs.empty")}</p>
          <button
            type="button"
            onClick={onNewComplaint}
            className="text-[13px] text-green-600 font-semibold border border-green-200 rounded-xl px-4 py-2 hover:bg-green-50 transition-colors"
          >
            {t("cs.first")}
          </button>
        </div>
      ) : (
        <div className="divide-y divide-gray-50">
          {complaints.map((complaint) => {
            const status = statusConfig[complaint.status] ?? {
              label: complaint.status,
              color: "text-gray-600",
              bg: "bg-gray-100",
            };
            const dept = departments.find(
              (d) => d.id === complaint.against_dept_id,
            );
            return (
              <div key={complaint.id} className="px-4 py-4 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-[13px] font-semibold text-gray-900 flex-1 leading-snug">
                    {complaint.subject}
                  </p>
                  <span
                    className={`text-[11px] px-2.5 py-1 rounded-full font-semibold shrink-0 ${status.bg} ${status.color}`}
                  >
                    {tOr(t, `cs.status.${complaint.status}`, complaint.status)}
                  </span>
                </div>

                <p className="text-[12px] text-gray-500 leading-relaxed line-clamp-2">
                  {complaint.body}
                </p>

                <div className="flex items-center gap-2 flex-wrap">
                  {dept && (
                    <span className="text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                      {dept.name}
                    </span>
                  )}
                  <span className="text-[11px] text-gray-400">
                    {new Date(complaint.created_at).toLocaleDateString(
                      dateLocale(locale),
                      {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                      },
                    )}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
