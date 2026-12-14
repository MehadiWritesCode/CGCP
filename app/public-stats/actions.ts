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

// app/public-stats/actions.ts

"use server";

import {
  fetchAllReports,
  fetchThisMonthReports,
  fetchLastMonthReports,
  fetchTotalUsers,
  fetchDepartments,
  fetchComplaints,
  fetchAnalyticsSnapshots,
} from "@/lib/queries/public-stats";
import {
  PublicStatsSchema,
  type PublicStats,
} from "@/lib/schemas/public-stats";
import { getT } from "@/lib/i18n/server";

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
  const t = await getT();

  // Fetch all data in parallel — DB errors propagate as user-safe strings
  const [
    reports,
    thisMonth,
    lastMonth,
    totalUsers,
    departments,
    complaints,
    snapshots,
  ] = await Promise.all([
    fetchAllReports(),
    fetchThisMonthReports(),
    fetchLastMonthReports(),
    fetchTotalUsers(),
    fetchDepartments(),
    fetchComplaints(),
    fetchAnalyticsSnapshots(12),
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

  // ── AI verification stats ───────────────────────────────────────────────
  const aiVerifiedCount = reports.filter((r) => r.ai_verified === true).length;
  const aiRejectedCount = reports.filter(
    (r) => r.status === "ai_rejected",
  ).length;
  const aiUncheckedCount = reports.filter(
    (r) => r.ai_checked_at == null,
  ).length;

  const confidenceScores = reports
    .map((r) => r.ai_confidence_score)
    .filter((s): s is number => s != null);
  const rawAvg = confidenceScores.length
    ? confidenceScores.reduce((sum, s) => sum + s, 0) / confidenceScores.length
    : 0;
  const avgConfidence = Math.min(
    100,
    Math.round(rawAvg > 1 ? rawAvg : rawAvg * 100),
  );

  const aiStats = {
    verified: aiVerifiedCount,
    rejected: aiRejectedCount,
    unchecked: aiUncheckedCount,
    avgConfidence,
  };

  // ── Department performance ──────────────────────────────────────────────
  type DeptAgg = {
    name: string;
    type: string;
    assigned: number;
    resolved: number;
    resolutionHoursSum: number;
    resolutionHoursCount: number;
  };
  const deptMap: Record<string, DeptAgg> = {};

  for (const d of departments) {
    deptMap[d.id] = {
      name: d.name,
      type: d.type,
      assigned: 0,
      resolved: 0,
      resolutionHoursSum: 0,
      resolutionHoursCount: 0,
    };
  }

  for (const r of reports) {
    if (!r.assigned_dept_id || !deptMap[r.assigned_dept_id]) continue;
    const entry = deptMap[r.assigned_dept_id];
    entry.assigned++;
    if (r.status === "resolved") {
      entry.resolved++;
      if (r.resolved_at) {
        const hours =
          (new Date(r.resolved_at).getTime() -
            new Date(r.created_at).getTime()) /
          (1000 * 60 * 60);
        entry.resolutionHoursSum += hours;
        entry.resolutionHoursCount++;
      }
    }
  }

  const topDepartments = Object.entries(deptMap)
    .filter(([, v]) => v.assigned > 0)
    .map(([id, v]) => ({
      id,
      name: v.name,
      type: v.type,
      assigned: v.assigned,
      resolved: v.resolved,
      resolutionRate: v.assigned
        ? Math.round((v.resolved / v.assigned) * 100)
        : 0,
      avgResolutionHours: v.resolutionHoursCount
        ? Math.round(v.resolutionHoursSum / v.resolutionHoursCount)
        : 0,
    }))
    .sort((a, b) => b.resolutionRate - a.resolutionRate)
    .slice(0, 10);

  // ── Complaints against departments ──────────────────────────────────────
  const complaintDeptCount: Record<string, number> = {};
  let cSubmitted = 0;
  let cUnderReview = 0;
  let cResolved = 0;
  let cRejected = 0;

  for (const c of complaints) {
    if (c.status === "submitted") cSubmitted++;
    else if (c.status === "under_review") cUnderReview++;
    else if (c.status === "resolved") cResolved++;
    else if (c.status === "rejected") cRejected++;

    if (c.against_dept_id) {
      complaintDeptCount[c.against_dept_id] =
        (complaintDeptCount[c.against_dept_id] ?? 0) + 1;
    }
  }

  const complaintTopDepartments = Object.entries(complaintDeptCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([deptId, count]) => ({
      name: deptMap[deptId]?.name ?? t("ps.unknownDept"),
      count,
    }));

  const complaintStats = {
    total: complaints.length,
    submitted: cSubmitted,
    underReview: cUnderReview,
    resolved: cResolved,
    rejected: cRejected,
    topDepartments: complaintTopDepartments,
  };

  // ── Historical trend ────────────────────────────────────────────────────
  const historicalTrend = snapshots.map((s) => ({
    date: s.snapshot_date,
    total: s.total_reports ?? 0,
    resolved: s.resolved_reports ?? 0,
    resolutionRate: s.resolution_rate ?? 0,
    emergencyCount: s.emergency_count ?? 0,
  }));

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
    aiStats,
    topDepartments,
    complaintStats,
    historicalTrend,
  });

  if (!result.success) {
    console.error(
      "[public-stats] aggregation schema error:",
      result.error.flatten(),
    );
    throw new Error(t("ps.error"));
  }

  return result.data;
}
