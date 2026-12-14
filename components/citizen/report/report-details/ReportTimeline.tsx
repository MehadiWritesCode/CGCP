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

// components/citizen/report-details/ReportTimeline.tsx
import { Clock, CheckCircle2 } from "lucide-react";
import { getLocale, getT } from "@/lib/i18n/server";
import { dateLocale } from "@/lib/i18n/translate";
import type { ReportDetail } from "@/lib/schemas/citizen/report-details";

interface TimelineStep {
  label: string;
  date: string | null | undefined;
  done: boolean;
}

interface ReportTimelineProps {
  report: ReportDetail;
}

export async function ReportTimeline({ report }: ReportTimelineProps) {
  const t = await getT();
  const locale = await getLocale();
  const steps: TimelineStep[] = [
    {
      label: t("rd.tlSubmitted"),
      date: report.created_at,
      done: true,
    },
    {
      label: t("rd.tlAi"),
      date: report.ai_checked_at,
      done: report.ai_verified !== null,
    },
    {
      label: t("rd.tlAssigned"),
      date: report.assigned_at,
      done: !!report.assigned_at,
    },
    {
      label: t("status.resolved"),
      date: report.resolved_at,
      done: !!report.resolved_at,
    },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
      <h2 className="font-semibold text-gray-800 text-sm mb-5">
        {t("rd.tlTitle")}
      </h2>

      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-3 top-3 bottom-3 w-px bg-gray-100" />

        <div className="space-y-6">
          {steps.map((step, i) => (
            <div key={i} className="flex items-start gap-4 relative">
              {/* Step indicator */}
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 z-10 transition-colors ${
                  step.done
                    ? "bg-green-500 shadow-sm shadow-green-200"
                    : "bg-gray-100"
                }`}
              >
                {step.done ? (
                  <CheckCircle2 className="w-4 h-4 text-white" />
                ) : (
                  <Clock className="w-3.5 h-3.5 text-gray-400" />
                )}
              </div>

              {/* Step content */}
              <div className="pt-1 min-w-0">
                <p
                  className={`text-sm font-medium ${
                    step.done ? "text-gray-800" : "text-gray-400"
                  }`}
                >
                  {step.label}
                </p>
                {step.date ? (
                  <p className="text-xs text-gray-400 mt-0.5">
                    {new Date(step.date).toLocaleDateString(dateLocale(locale), {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </p>
                ) : (
                  !step.done && (
                    <p className="text-xs text-gray-300 mt-0.5">
                      {t("status.pending")}
                    </p>
                  )
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
