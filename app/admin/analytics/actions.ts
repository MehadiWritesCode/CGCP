"use server";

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

import { createClient } from "@/lib/supabase/server";

export async function getAnalyticsData() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") return null;

  const [reportsRes, complaintsRes, departmentsRes, profilesRes, snapshotsRes] =
    await Promise.all([
      supabase
        .from("reports")
        .select(
          "id, status, sub_category, district, is_emergency, ai_verified, ai_verdict, created_at, resolved_at, assigned_dept_id, upvote_count",
        ),
      supabase.from("complaints").select("id, status, created_at"),
      supabase.from("departments").select("id, name, type"),
      supabase.from("profiles").select("id, role, created_at, last_seen_at"),
      supabase
        .from("analytics_snapshots")
        .select("*")
        .order("snapshot_date", { ascending: true })
        .limit(30),
    ]);

  const reports = reportsRes.data ?? [];
  const complaints = complaintsRes.data ?? [];
  const departments = departmentsRes.data ?? [];
  const profiles = profilesRes.data ?? [];
  const snapshots = snapshotsRes.data ?? [];

  // ---- KPIs ----
  const totalReports = reports.length;
  const resolvedReports = reports.filter(
    (r) => r.status === "resolved" || r.status === "closed",
  ).length;
  const resolutionRate =
    totalReports > 0 ? Math.round((resolvedReports / totalReports) * 100) : 0;

  const resolvedWithTimes = reports.filter(
    (r) => r.resolved_at && r.created_at,
  );
  const avgResolutionHours =
    resolvedWithTimes.length > 0
      ? Math.round(
          resolvedWithTimes.reduce((sum, r) => {
            const hrs =
              (new Date(r.resolved_at as string).getTime() -
                new Date(r.created_at).getTime()) /
              (1000 * 60 * 60);
            return sum + hrs;
          }, 0) / resolvedWithTimes.length,
        )
      : null;

  const emergencyCount = reports.filter((r) => r.is_emergency).length;

  const totalComplaints = complaints.length;
  const pendingComplaints = complaints.filter(
    (c) => c.status === "submitted" || c.status === "under_review",
  ).length;
  const resolvedComplaints = complaints.filter(
    (c) => c.status === "resolved",
  ).length;

  // ---- Status funnel ----
  const statusCounts: Record<string, number> = {};
  reports.forEach((r) => {
    statusCounts[r.status] = (statusCounts[r.status] || 0) + 1;
  });

  // ---- Category breakdown ----
  const categoryCounts: Record<string, number> = {};
  reports.forEach((r) => {
    const cat = r.sub_category ?? "other";
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  });
  const categoryBreakdown = Object.entries(categoryCounts)
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // ---- Department performance ----
  const deptMap = new Map(departments.map((d) => [d.id, d.name]));
  const deptCounts: Record<string, { assigned: number; resolved: number }> = {};
  reports.forEach((r) => {
    if (!r.assigned_dept_id) return;
    if (!deptCounts[r.assigned_dept_id]) {
      deptCounts[r.assigned_dept_id] = { assigned: 0, resolved: 0 };
    }
    deptCounts[r.assigned_dept_id].assigned += 1;
    if (r.status === "resolved" || r.status === "closed") {
      deptCounts[r.assigned_dept_id].resolved += 1;
    }
  });
  const departmentPerformance = Object.entries(deptCounts)
    .map(([deptId, stats]) => ({
      name: deptMap.get(deptId) ?? "Unknown",
      assigned: stats.assigned,
      resolved: stats.resolved,
      rate:
        stats.assigned > 0
          ? Math.round((stats.resolved / stats.assigned) * 100)
          : 0,
    }))
    .sort((a, b) => b.assigned - a.assigned)
    .slice(0, 10);

  // ---- Geographic breakdown ----
  const districtCounts: Record<string, number> = {};
  reports.forEach((r) => {
    const d = r.district ?? "অজানা";
    districtCounts[d] = (districtCounts[d] || 0) + 1;
  });
  const districtBreakdown = Object.entries(districtCounts)
    .map(([district, count]) => ({ district, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  // ---- AI verification stats ----
  const aiVerified = reports.filter((r) => r.ai_verified === true).length;
  const aiRejected = reports.filter(
    (r) => r.status === "ai_rejected" || r.ai_verdict === "reject",
  ).length;
  const aiPending = reports.filter((r) => r.ai_verified === null).length;

  // ---- User engagement ----
  const totalUsers = profiles.length;
  const totalCitizens = profiles.filter((p) => p.role === "citizen").length;
  const now = Date.now();
  const activeLast7Days = profiles.filter(
    (p) =>
      p.last_seen_at &&
      now - new Date(p.last_seen_at).getTime() < 7 * 24 * 60 * 60 * 1000,
  ).length;
  const totalUpvotes = reports.reduce(
    (sum, r) => sum + (r.upvote_count ?? 0),
    0,
  );

  const registrationTrend: Record<string, number> = {};
  profiles.forEach((p) => {
    const month = p.created_at.slice(0, 7);
    registrationTrend[month] = (registrationTrend[month] || 0) + 1;
  });
  const registrationTrendData = Object.entries(registrationTrend)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-6)
    .map(([month, count]) => ({ month, count }));

  // ---- Report trend (prefer snapshots, fallback to raw grouping) ----
  let reportTrend = snapshots.map((s) => ({
    date: s.snapshot_date,
    total: s.total_reports ?? 0,
    resolved: s.resolved_reports ?? 0,
  }));

  if (reportTrend.length === 0) {
    const dayCounts: Record<string, number> = {};
    reports.forEach((r) => {
      const day = r.created_at.slice(0, 10);
      dayCounts[day] = (dayCounts[day] || 0) + 1;
    });
    reportTrend = Object.entries(dayCounts)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-30)
      .map(([date, total]) => ({ date, total, resolved: 0 }));
  }

  return {
    kpis: {
      totalReports,
      resolutionRate,
      avgResolutionHours,
      emergencyCount,
      totalComplaints,
      pendingComplaints,
      resolvedComplaints,
    },
    statusCounts,
    categoryBreakdown,
    departmentPerformance,
    districtBreakdown,
    aiStats: { aiVerified, aiRejected, aiPending },
    userEngagement: {
      totalUsers,
      totalCitizens,
      activeLast7Days,
      totalUpvotes,
      registrationTrendData,
    },
    reportTrend,
  };
}
