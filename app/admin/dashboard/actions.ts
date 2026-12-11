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
import { Database } from "@/types/database.types";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";

type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];
type DepartmentRow = Database["public"]["Tables"]["departments"]["Row"];

interface DashboardStats {
  totalReports: number;
  totalUsers: number;
  totalDepartments: number;
  totalCitizens: number;
  reportsByStatus: {
    pending: number;
    assigned: number;
    in_progress: number;
    resolved: number;
    ai_rejected: number;
  };
  reportsByDepartment: Array<{
    name: string;
    count: number;
  }>;
  resolutionRate: number;
  avgResolutionTime: number | null;
  recentActivities: Array<{
    id: string;
    type: string;
    description: string;
    timestamp: string;
  }>;
  // ── complaints stats ──
  totalComplaints: number;
  complaintsByStatus: {
    submitted: number;
    under_review: number;
    resolved: number;
    rejected: number;
  };
  pendingComplaintsCount: number;
}

export async function getAdminDashboardStats(): Promise<DashboardStats | null> {
  const supabase = await createClient();

  try {
    const user = await getCurrentUser();

    if (!user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "admin") return null;

    const [
      { data: allReports },
      { data: allUsers },
      { data: allDepartments },
      { data: allComplaints },
    ] = await Promise.all([
      supabase
        .from("reports")
        .select("id, status, created_at, resolved_at, assigned_dept_id"),
      supabase.from("profiles").select("id, role"),
      supabase.from("departments").select("id, name, type"),
      supabase.from("complaints").select("id, status, created_at"),
    ]);

    const totalReports = allReports?.length || 0;
    const totalUsers = allUsers?.length || 0;
    const totalDepartments = allDepartments?.length || 0;
    const totalCitizens =
      allUsers?.filter(
        (u: Pick<ProfileRow, "id" | "role">) => u.role === "citizen",
      ).length || 0;

    const reportsByStatus = {
      pending: allReports?.filter((r) => r.status === "pending").length || 0,
      assigned: allReports?.filter((r) => r.status === "assigned").length || 0,
      in_progress:
        allReports?.filter((r) => r.status === "in_progress").length || 0,
      resolved: allReports?.filter((r) => r.status === "resolved").length || 0,
      ai_rejected:
        allReports?.filter((r) => r.status === "ai_rejected").length || 0,
    };

    const deptMap = new Map(
      (allDepartments as Pick<DepartmentRow, "id" | "name" | "type">[])?.map(
        (d) => [d.id, d.name],
      ) || [],
    );

    const reportsByDeptMap = new Map<string, number>();
    allReports?.forEach((r) => {
      if (r.assigned_dept_id) {
        reportsByDeptMap.set(
          r.assigned_dept_id,
          (reportsByDeptMap.get(r.assigned_dept_id) || 0) + 1,
        );
      }
    });

    const reportsByDepartment = Array.from(reportsByDeptMap.entries()).map(
      ([deptId, count]) => ({
        name: deptMap.get(deptId) || "Unknown",
        count,
      }),
    );

    const resolutionRate =
      totalReports > 0
        ? Math.round((reportsByStatus.resolved / totalReports) * 100)
        : 0;

    let avgResolutionTime: number | null = null;
    const resolvedReports =
      allReports?.filter(
        (r): r is typeof r & { resolved_at: string } =>
          r.status === "resolved" && !!r.created_at && !!r.resolved_at,
      ) || [];

    if (resolvedReports.length > 0) {
      const totalTime = resolvedReports.reduce((sum, r) => {
        const created = new Date(r.created_at).getTime();
        const resolved = new Date(r.resolved_at).getTime();
        return sum + (resolved - created);
      }, 0);
      avgResolutionTime = Math.round(
        totalTime / resolvedReports.length / (1000 * 60 * 60),
      );
    }

    const recentActivities = (allReports || []).slice(0, 10).map((r) => ({
      id: r.id,
      type: "report",
      description: "Report created",
      timestamp: r.created_at,
    }));

    // ── Complaints stats ──
    const totalComplaints = allComplaints?.length || 0;
    const complaintsByStatus = {
      submitted:
        allComplaints?.filter((c) => c.status === "submitted").length || 0,
      under_review:
        allComplaints?.filter((c) => c.status === "under_review").length || 0,
      resolved:
        allComplaints?.filter((c) => c.status === "resolved").length || 0,
      rejected:
        allComplaints?.filter((c) => c.status === "rejected").length || 0,
    };
    const pendingComplaintsCount =
      complaintsByStatus.submitted + complaintsByStatus.under_review;

    return {
      totalReports,
      totalUsers,
      totalDepartments,
      totalCitizens,
      reportsByStatus,
      reportsByDepartment,
      resolutionRate,
      avgResolutionTime,
      recentActivities,
      totalComplaints,
      complaintsByStatus,
      pendingComplaintsCount,
    };
  } catch (error) {
    console.error("Error fetching admin dashboard stats:", error);
    return null;
  }
}
