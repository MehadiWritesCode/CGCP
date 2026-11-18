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

// components/citizen/report/report-history/ReportHistorySummary.tsx

interface Props {
  total: number;
  pending: number;
  resolved: number;
}

export function ReportHistorySummary({ total, pending, resolved }: Props) {
  const items = [
    { label: "মোট", value: total, color: "text-gray-800" },
    { label: "অপেক্ষমান", value: pending, color: "text-yellow-600" },
    { label: "সমাধান", value: resolved, color: "text-green-600" },
  ];

  return (
    <div className="grid grid-cols-3 gap-3">
      {items.map((s) => (
        <div
          key={s.label}
          className="bg-white rounded-xl border border-gray-100 p-4 text-center"
        >
          <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
          <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
        </div>
      ))}
    </div>
  );
}
