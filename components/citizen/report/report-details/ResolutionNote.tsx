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

// components/citizen/report-details/ResolutionNote.tsx
import { CheckCircle2 } from "lucide-react";
import { getLocale, getT } from "@/lib/i18n/server";
import { dateLocale } from "@/lib/i18n/translate";
import type { ReportDetail } from "@/lib/schemas/citizen/report-details";

interface ResolutionNoteProps {
  note: string;
  resolvedAt: ReportDetail["resolved_at"];
}

export async function ResolutionNote({
  note,
  resolvedAt,
}: ResolutionNoteProps) {
  const t = await getT();
  const locale = await getLocale();
  return (
    <div className="bg-green-50 border border-green-200 rounded-xl p-4 space-y-1.5">
      <p className="text-xs font-semibold text-green-700 flex items-center gap-1.5">
        <CheckCircle2 className="w-3.5 h-3.5" />
        {t("rd.resolutionNote")}
      </p>
      <p className="text-sm text-green-700 leading-relaxed">{note}</p>
      {resolvedAt && (
        <p className="text-xs text-green-500">
          {new Date(resolvedAt).toLocaleDateString(dateLocale(locale), {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      )}
    </div>
  );
}
