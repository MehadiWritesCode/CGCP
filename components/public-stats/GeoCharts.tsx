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

// components/public-stats/GeoCharts.tsx

import { MapPin } from "lucide-react";
import type { PublicStats } from "@/lib/schemas/public-stats";
import { toBanglaNum, pct } from "./config";

interface DivisionProps {
  topDivisions: PublicStats["topDivisions"];
}

export function DivisionChart({ topDivisions }: DivisionProps) {
  const maxTotal = Math.max(...topDivisions.map((d) => d.total), 1);

  return (
    <div className="bg-white border-y md:border border-gray-200 md:rounded-xl overflow-hidden">
      <div className="px-4 md:px-5 py-3 border-b border-gray-100 flex items-center gap-2">
        <MapPin className="w-3.5 h-3.5 text-green-600" />
        <h3 className="text-sm font-semibold text-gray-700">
          বিভাগ অনুযায়ী রিপোর্ট
        </h3>
      </div>

      {topDivisions.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-6">ডেটা নেই</p>
      ) : (
        <div className="divide-y divide-gray-100">
          {topDivisions.map(({ name, total, resolved }) => (
            <div key={name} className="px-4 md:px-5 py-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-gray-700">{name}</span>
                <div className="flex items-center gap-3 text-gray-400">
                  <span>মোট {toBanglaNum(total)}</span>
                  <span>সমাধান {pct(resolved, total)}</span>
                </div>
              </div>
              <div className="h-1 bg-gray-100 rounded-full overflow-hidden flex">
                <div
                  className="bg-green-500 h-full transition-all"
                  style={{ width: `${(resolved / maxTotal) * 100}%` }}
                />
                <div
                  className="bg-green-100 h-full transition-all"
                  style={{ width: `${((total - resolved) / maxTotal) * 100}%` }}
                />
              </div>
            </div>
          ))}
          <div className="px-4 md:px-5 py-2.5 flex items-center gap-4 text-[11px] text-gray-400">
            <Legend color="bg-green-500" label="সমাধান" />
            <Legend color="bg-green-100" label="অপেক্ষমান" />
          </div>
        </div>
      )}
    </div>
  );
}

interface DistrictProps {
  topDistricts: PublicStats["topDistricts"];
}

export function DistrictChart({ topDistricts }: DistrictProps) {
  const maxTotal = Math.max(...topDistricts.map((d) => d.total), 1);

  return (
    <div className="bg-white border-y md:border border-gray-200 md:rounded-xl overflow-hidden">
      <div className="px-4 md:px-5 py-3 border-b border-gray-100 flex items-center gap-2">
        <MapPin className="w-3.5 h-3.5 text-green-600" />
        <h3 className="text-sm font-semibold text-gray-700">শীর্ষ ১০ জেলা</h3>
      </div>

      {topDistricts.length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-6">ডেটা নেই</p>
      ) : (
        <div className="divide-y divide-gray-100">
          {topDistricts.map(({ name, total, resolved }, i) => (
            <div key={name} className="px-4 md:px-5 py-3 space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600 flex items-center gap-1.5">
                  <span className="text-gray-300 w-4 shrink-0">
                    {toBanglaNum(i + 1)}.
                  </span>
                  {name}
                </span>
                <div className="flex items-center gap-2 text-gray-400">
                  <span>{toBanglaNum(total)}</span>
                  <span>{pct(resolved, total)}</span>
                </div>
              </div>
              <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="bg-green-500 h-full rounded-full transition-all"
                  style={{ width: `${(total / maxTotal) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

interface UpazilaProps {
  topUpazilas: PublicStats["topUpazilas"];
  total: number;
}

export function UpazilaChart({ topUpazilas, total }: UpazilaProps) {
  const maxCount = Math.max(...topUpazilas.map((u) => u.count), 1);

  return (
    <div className="bg-white border-y md:border border-gray-200 md:rounded-xl overflow-hidden">
      <div className="px-4 md:px-5 py-3 border-b border-gray-100 flex items-center gap-2">
        <MapPin className="w-3.5 h-3.5 text-green-600" />
        <h3 className="text-sm font-semibold text-gray-700">শীর্ষ ১০ উপজেলা</h3>
      </div>

      {topUpazilas.length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-6">ডেটা নেই</p>
      ) : (
        <div className="divide-y divide-gray-100">
          {topUpazilas.map(({ key, count }, i) => (
            <div key={key} className="px-4 md:px-5 py-3 space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-600 flex items-center gap-1.5">
                  <span className="text-gray-300 w-4 shrink-0">
                    {toBanglaNum(i + 1)}.
                  </span>
                  {key}
                </span>
                <div className="flex items-center gap-2 text-gray-400">
                  <span>{toBanglaNum(count)}</span>
                  <span>{pct(count, total)}</span>
                </div>
              </div>
              <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="bg-green-500 h-full rounded-full transition-all"
                  style={{ width: `${(count / maxCount) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className={`w-2 h-2 rounded-full ${color} inline-block`} />
      {label}
    </span>
  );
}
