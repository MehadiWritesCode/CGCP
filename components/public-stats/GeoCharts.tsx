/**
 * components/public-stats/ui/GeoCharts.tsx
 */

import { MapPin } from "lucide-react";
import type { PublicStats } from "@/lib/schemas/public-stats";
import { toBanglaNum, pct } from "./config";

// ── Division bars ─────────────────────────────────────────────────────────────

interface DivisionProps {
  topDivisions: PublicStats["topDivisions"];
}

export function DivisionChart({ topDivisions }: DivisionProps) {
  const maxTotal = Math.max(...topDivisions.map((d) => d.total), 1);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <div className="flex items-center gap-2 mb-5">
        <MapPin className="w-4 h-4 text-purple-600" />
        <h2 className="font-semibold text-gray-800">বিভাগ অনুযায়ী</h2>
      </div>
      {topDivisions.length === 0 ? (
        <p className="text-sm text-gray-400 text-center py-8">ডেটা নেই</p>
      ) : (
        <div className="space-y-4">
          {topDivisions.map(({ name, total, resolved }) => (
            <div key={name} className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">
                  {name}
                </span>
                <div className="flex items-center gap-3 text-xs">
                  <span className="text-gray-500">
                    মোট: {toBanglaNum(total)}
                  </span>
                  <span className="text-green-600">
                    সমাধান: {toBanglaNum(resolved)}
                  </span>
                  <span className="font-medium text-gray-700">
                    {pct(resolved, total)}
                  </span>
                </div>
              </div>
              <div className="flex h-2.5 rounded-full overflow-hidden bg-gray-100">
                <div
                  className="bg-green-500"
                  style={{ width: `${(resolved / maxTotal) * 100}%` }}
                />
                <div
                  className="bg-yellow-400"
                  style={{ width: `${((total - resolved) / maxTotal) * 100}%` }}
                />
              </div>
            </div>
          ))}
          <div className="flex items-center gap-4 text-xs text-gray-400 pt-1">
            <Legend color="bg-green-500" label="সমাধান" />
            <Legend color="bg-yellow-400" label="অপেক্ষমান" />
          </div>
        </div>
      )}
    </div>
  );
}

// ── District + Upazila side by side ──────────────────────────────────────────

interface DistrictProps {
  topDistricts: PublicStats["topDistricts"];
}

export function DistrictChart({ topDistricts }: DistrictProps) {
  const maxTotal = Math.max(...topDistricts.map((d) => d.total), 1);

  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <div className="flex items-center gap-2 mb-4">
        <MapPin className="w-4 h-4 text-blue-600" />
        <h2 className="font-semibold text-gray-800 text-sm">শীর্ষ ১০ জেলা</h2>
      </div>
      {topDistricts.length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-6">ডেটা নেই</p>
      ) : (
        <div className="space-y-2.5">
          {topDistricts.map(({ name, total, resolved }, i) => (
            <div key={name} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-700 flex items-center gap-1.5">
                  <span className="text-gray-400">{toBanglaNum(i + 1)}.</span>
                  {name}
                </span>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-gray-500">{toBanglaNum(total)}</span>
                  <span className="text-green-600">{pct(resolved, total)}</span>
                </div>
              </div>
              <div className="flex h-2 rounded-full overflow-hidden bg-gray-100">
                <div
                  className="bg-blue-500"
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
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
      <div className="flex items-center gap-2 mb-4">
        <MapPin className="w-4 h-4 text-teal-600" />
        <h2 className="font-semibold text-gray-800 text-sm">শীর্ষ ১০ উপজেলা</h2>
      </div>
      {topUpazilas.length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-6">ডেটা নেই</p>
      ) : (
        <div className="space-y-2.5">
          {topUpazilas.map(({ key, count }, i) => (
            <div key={key} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-700 flex items-center gap-1.5">
                  <span className="text-gray-400">{toBanglaNum(i + 1)}.</span>
                  {key}
                </span>
                <div className="flex items-center gap-2 text-xs">
                  <span className="text-gray-500">{toBanglaNum(count)}</span>
                  <span className="text-teal-600">{pct(count, total)}</span>
                </div>
              </div>
              <div className="flex h-2 rounded-full overflow-hidden bg-gray-100">
                <div
                  className="bg-teal-500"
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

// ── shared ────────────────────────────────────────────────────────────────────
function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1">
      <span className={`w-2 h-2 rounded-full ${color} inline-block`} />
      {label}
    </span>
  );
}
