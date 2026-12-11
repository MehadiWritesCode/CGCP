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

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { Database } from "@/types/database.types";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";

type ReportStatus = Database["public"]["Enums"]["report_status"];

interface DepartmentStats {
  assignedCount: number;
  inProgressCount: number;
  resolvedCount: number;
  totalCount: number;
  departmentName: string;
  departmentType: string;
  recentReports: Array<{
    id: string;
    title: string;
    sub_category: string;
    status: ReportStatus;
    created_at: string;
    citizen_name: string;
  }>;
  avgResolutionTime: number | null;
  resolutionRate: number | null;
}

export async function getDepartmentStats(): Promise<DepartmentStats | null> {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    },
  );

  try {
    // Get current user
    const user = await getCurrentUser();

    if (!user) {
      return null;
    }

    // Get user's department
    const { data: profile } = await supabase
      .from("profiles")
      .select("department_id, role")
      .eq("id", user.id)
      .single();

    if (!profile?.department_id) {
      return null;
    }

    // Get department details
    const { data: department } = await supabase
      .from("departments")
      .select("id, name, type")
      .eq("id", profile.department_id)
      .single();

    if (!department) {
      return null;
    }

    // Get all reports assigned to this department
    const { data: allReports } = await supabase
      .from("reports")
      .select(
        "id, title, sub_category, status, created_at, resolved_at, citizen_id, is_emergency, upvote_count",
      )
      .eq("assigned_dept_id", profile.department_id)
      .order("is_emergency", { ascending: false })
      .order("upvote_count", { ascending: false })
      .order("created_at", { ascending: false });

    // Get citizen names for reports
    const citizenIds = [...new Set(allReports?.map((r) => r.citizen_id) || [])];
    const { data: citizens } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", citizenIds);

    const citizenMap = new Map(citizens?.map((c) => [c.id, c.full_name]) || []);

    // Calculate stats
    const assignedCount =
      allReports?.filter((r) => r.status === "assigned").length || 0;
    const inProgressCount =
      allReports?.filter((r) => r.status === "in_progress").length || 0;
    const resolvedCount =
      allReports?.filter((r) => r.status === "resolved").length || 0;
    const totalCount = allReports?.length || 0;

    // Calculate resolution rate
    const resolutionRate =
      totalCount > 0 ? Math.round((resolvedCount / totalCount) * 100) : 0;

    // Calculate average resolution time
    let avgResolutionTime: number | null = null;
    const resolvedReports =
      allReports?.filter(
        (r) => r.status === "resolved" && r.created_at && r.resolved_at,
      ) || [];

    if (resolvedReports.length > 0) {
      const totalTime = resolvedReports.reduce((sum, r) => {
        const created = new Date(r.created_at).getTime();
        const resolved = new Date(r.resolved_at!).getTime();
        return sum + (resolved - created);
      }, 0);
      avgResolutionTime = Math.round(
        totalTime / resolvedReports.length / (1000 * 60 * 60),
      ); // hours
    }

    // Get recent reports (last 5)
    const recentReports = (allReports || []).slice(0, 5).map((r) => ({
      id: r.id,
      title: r.title,
      sub_category: r.sub_category || "Unknown",
      status: r.status as ReportStatus,
      created_at: r.created_at,
      citizen_name: citizenMap.get(r.citizen_id) || "Unknown Citizen",
    }));

    return {
      assignedCount,
      inProgressCount,
      resolvedCount,
      totalCount,
      departmentName: department.name,
      departmentType: department.type,
      recentReports,
      avgResolutionTime,
      resolutionRate,
    };
  } catch (error) {
    console.error("Error fetching department stats:", error);
    return null;
  }
}
