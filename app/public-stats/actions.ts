// app/public-stats/actions.ts

"use server";

import {
  fetchAllReports,
  fetchThisMonthReports,
  fetchLastMonthReports,
  fetchTotalUsers,
} from "@/lib/queries/public-stats";
import {
  PublicStatsSchema,
  type PublicStats,
} from "@/lib/schemas/public-stats";

// ── Category / parent mappings ────────────────────────────────────────────────

const CRIME_CATEGORIES = new Set([
  "murder",
  "robbery",
  "theft",
  "rape",
  "assault",
  "threat",
  "kidnapping",
  "fraud",
  "drug",
  "vandalism",
  "crime_other",
]);
const URBAN_CATEGORIES = new Set([
  "road_damage",
  "traffic_light",
  "street_light",
  "footpath",
  "bridge_damage",
  "drainage",
  "garbage",
  "public_property",
  "water_supply",
  "gas_supply",
  "urban_other",
]);
const EMERGENCY_CATEGORIES = new Set([
  "fire",
  "flood",
  "accident",
  "building_collapse",
  "gas_leak",
  "emergency_other",
]);
const HEALTH_CATEGORIES = new Set([
  "health_hazard",
  "epidemic",
  "hospital_issue",
  "health_other",
]);
const ENVIRONMENT_CATEGORIES = new Set([
  "air_pollution",
  "water_pollution",
  "noise_pollution",
  "tree_cutting",
  "environment_other",
]);
const POWER_CATEGORIES = new Set(["power_outage", "power_other"]);

function getParent(category: string): string {
  if (CRIME_CATEGORIES.has(category)) return "crime";
  if (URBAN_CATEGORIES.has(category)) return "urban";
  if (EMERGENCY_CATEGORIES.has(category)) return "emergency";
  if (HEALTH_CATEGORIES.has(category)) return "health";
  if (ENVIRONMENT_CATEGORIES.has(category)) return "environment";
  if (POWER_CATEGORIES.has(category)) return "power";
  return "other";
}

const ACTIVE_STATUSES = new Set([
  "pending",
  "ai_verified",
  "assigned",
  "in_progress",
]);

// ── Main action ───────────────────────────────────────────────────────────────

export async function getPublicStats(): Promise<PublicStats> {
  // Fetch all data in parallel — DB errors propagate as user-safe strings
  const [reports, thisMonth, lastMonth, totalUsers] = await Promise.all([
    fetchAllReports(),
    fetchThisMonthReports(),
    fetchLastMonthReports(),
    fetchTotalUsers(),
  ]);

  // ── Core counts ──────────────────────────────────────────────────────────
  const total = reports.length;
  const resolved = reports.filter((r) => r.status === "resolved").length;
  const pending = reports.filter((r) => ACTIVE_STATUSES.has(r.status)).length;
  const emergency = reports.filter((r) => r.is_emergency).length;
  const resolutionRate = total ? Math.round((resolved / total) * 100) : 0;

  // ── Average resolution time (hours) ─────────────────────────────────────
  const resolvedWithTime = reports.filter(
    (r) => r.status === "resolved" && r.resolved_at != null,
  );
  const avgResolutionHours = resolvedWithTime.length
    ? Math.round(
        resolvedWithTime.reduce((sum, r) => {
          const diff =
            new Date(r.resolved_at!).getTime() -
            new Date(r.created_at).getTime();
          return sum + diff / (1000 * 60 * 60);
        }, 0) / resolvedWithTime.length,
      )
    : 0;

  // ── Monthly comparison ───────────────────────────────────────────────────
  const thisMonthResolved = thisMonth.filter(
    (r) => r.status === "resolved",
  ).length;
  const lastMonthResolved = lastMonth.filter(
    (r) => r.status === "resolved",
  ).length;
  const resolutionTrend = lastMonthResolved
    ? Math.round(
        ((thisMonthResolved - lastMonthResolved) / lastMonthResolved) * 100,
      )
    : 0;

  // ── Category aggregation ─────────────────────────────────────────────────
  const categoryCount: Record<string, number> = {};
  const parentCount: Record<string, number> = {};

  for (const r of reports) {
    if (!r.sub_category) continue;
    const cat = r.sub_category.slice(0, 64); // hard cap on length
    categoryCount[cat] = (categoryCount[cat] ?? 0) + 1;
    const parent = getParent(cat);
    parentCount[parent] = (parentCount[parent] ?? 0) + 1;
  }

  const topCategories = Object.entries(categoryCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([key, count]) => ({ key, count }));

  // ── Geographic aggregation ───────────────────────────────────────────────
  const divisionMap: Record<string, { total: number; resolved: number }> = {};
  const districtMap: Record<string, { total: number; resolved: number }> = {};
  const upazilaCount: Record<string, number> = {};

  for (const r of reports) {
    if (r.division) {
      const d = r.division.slice(0, 64);
      if (!divisionMap[d]) divisionMap[d] = { total: 0, resolved: 0 };
      divisionMap[d].total++;
      if (r.status === "resolved") divisionMap[d].resolved++;
    }
    if (r.district) {
      const d = r.district.slice(0, 64);
      if (!districtMap[d]) districtMap[d] = { total: 0, resolved: 0 };
      districtMap[d].total++;
      if (r.status === "resolved") districtMap[d].resolved++;
    }
    if (r.upazila) {
      const u = r.upazila.slice(0, 64);
      upazilaCount[u] = (upazilaCount[u] ?? 0) + 1;
    }
  }

  const topDivisions = Object.entries(divisionMap)
    .sort((a, b) => b[1].total - a[1].total)
    .map(([name, s]) => ({ name, ...s }));

  const topDistricts = Object.entries(districtMap)
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 10)
    .map(([name, s]) => ({ name, ...s }));

  const topUpazilas = Object.entries(upazilaCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([key, count]) => ({ key, count }));

  // ── Validate final shape before returning ────────────────────────────────
  const result = PublicStatsSchema.safeParse({
    total,
    resolved,
    pending,
    emergency,
    resolutionRate,
    avgResolutionHours,
    totalUsers,
    thisMonthTotal: thisMonth.length,
    thisMonthResolved,
    lastMonthTotal: lastMonth.length,
    lastMonthResolved,
    resolutionTrend,
    topCategories,
    parentCounts: parentCount,
    topDivisions,
    topDistricts,
    topUpazilas,
  });

  if (!result.success) {
    console.error(
      "[public-stats] aggregation schema error:",
      result.error.flatten(),
    );
    throw new Error("পরিসংখ্যান তৈরি করতে সমস্যা হয়েছে।");
  }

  return result.data;
}
