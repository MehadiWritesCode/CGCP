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

// components/citizen/report-details/AssignedDepartment.tsx
import { Phone, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getLocale, getT } from "@/lib/i18n/server";
import { dateLocale } from "@/lib/i18n/translate";
import type { ReportDetail } from "@/lib/schemas/citizen/report-details";

interface AssignedDepartmentProps {
  department: NonNullable<ReportDetail["departments"]>;
  assignedAt: string | null;
}

export async function AssignedDepartment({
  department,
  assignedAt,
}: AssignedDepartmentProps) {
  const t = await getT();
  const locale = await getLocale();
  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
      <h2 className="font-semibold text-gray-800 text-sm mb-3 flex items-center gap-1.5">
        <Building2 className="w-4 h-4 text-gray-400" />
        {t("rd.department")}
      </h2>

      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <p className="font-medium text-gray-800 text-sm">{department.name}</p>
          <p className="text-xs text-gray-400 mt-0.5 capitalize">
            {department.type.replace(/_/g, " ")}
          </p>
          {assignedAt && (
            <p className="text-xs text-gray-400 mt-0.5">
              {t("rd.assignedOn")}{" "}
              {new Date(assignedAt).toLocaleDateString(dateLocale(locale), {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          )}
        </div>

        {department.head_phone && (
          <a href={`tel:${department.head_phone}`}>
            <Button
              variant="outline"
              size="sm"
              className="text-green-600 border-green-200 hover:bg-green-50 gap-1.5"
            >
              <Phone className="w-3.5 h-3.5" />
              {t("rd.contact")}
            </Button>
          </a>
        )}
      </div>
    </div>
  );
}
