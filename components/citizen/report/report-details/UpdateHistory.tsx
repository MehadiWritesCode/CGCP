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

// components/citizen/report-details/UpdateHistory.tsx
import { STATUS_CONFIG } from "./constants";
import { getLocale, getT } from "@/lib/i18n/server";
import { dateLocale, localizeDigits, tOr } from "@/lib/i18n/translate";
import type { ReportUpdate } from "@/lib/schemas/citizen/report-details";

interface UpdateHistoryProps {
  updates: ReportUpdate[];
}

export async function UpdateHistory({ updates }: UpdateHistoryProps) {
  const publicUpdates = updates.filter((u) => u.is_public);
  if (publicUpdates.length === 0) return null;
  const t = await getT();
  const locale = await getLocale();

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
      <h2 className="font-semibold text-gray-800 text-sm mb-4">
        {t("rd.updates")}{" "}
        <span className="font-normal text-gray-400">
          {t("rd.count", { n: localizeDigits(publicUpdates.length, locale) })}
        </span>
      </h2>

      <div className="space-y-4">
        {publicUpdates.map((update, i) => {
          const statusCfg = STATUS_CONFIG[update.new_status];
          return (
            <div
              key={update.id}
              className={`flex gap-3 pb-4 ${
                i < publicUpdates.length - 1 ? "border-b border-gray-50" : ""
              }`}
            >
              {/* Avatar */}
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-100 to-gray-200 flex items-center justify-center shrink-0 text-sm">
                {update.updated_by?.role === "admin" ? "🛡️" : "👤"}
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-medium text-gray-700">
                    {update.updated_by?.full_name ?? t("rd.authority")}
                  </span>

                  {statusCfg && (
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full font-medium ${statusCfg.bg} ${statusCfg.color}`}
                    >
                      {tOr(t, `status.${update.new_status}`, update.new_status)}
                    </span>
                  )}
                </div>

                {update.note && (
                  <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                    {update.note}
                  </p>
                )}

                <p className="text-[11px] text-gray-400 mt-1">
                  {new Date(update.created_at).toLocaleString(dateLocale(locale), {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
