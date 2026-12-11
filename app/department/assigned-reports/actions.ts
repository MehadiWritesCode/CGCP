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

type ReportStatus = Database["public"]["Enums"]["report_status"];

interface ReportListItem {
  id: string;
  title: string;
  sub_category: string;
  status: ReportStatus;
  created_at: string;
  citizen_name: string;
  is_emergency: boolean;
  upvote_count: number;
}

interface ReportListResponse {
  reports: ReportListItem[];
  total: number;
  counts: {
    assigned: number;
    in_progress: number;
    resolved: number;
  };
}

export async function getAssignedReports(
  status?: ReportStatus,
): Promise<ReportListResponse | null> {
  const supabase = await createClient();

  try {
    const user = await getCurrentUser();

    if (!user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("department_id")
      .eq("id", user.id)
      .single();
    if (!profile?.department_id) return null;

    let query = supabase
      .from("v_reports_masked")
      .select(
        "id, title, sub_category, status, created_at, citizen_id, is_anonymous, is_emergency, upvote_count",
      )
      .eq("assigned_dept_id", profile.department_id)
      .order("is_emergency", { ascending: false })
      .order("upvote_count", { ascending: false })
      .order("created_at", { ascending: false });

    if (status) {
      query = query.eq("status", status);
    }

    const { data: allReports, error } = await query;
    if (error) throw error;
    if (!allReports) return null;

    const citizenIds = [
      ...new Set(
        allReports
          .filter((r) => !r.is_anonymous && r.citizen_id)
          .map((r) => r.citizen_id as string),
      ),
    ];

    const citizenMap = new Map<string, string>();
    if (citizenIds.length > 0) {
      const { data: citizens } = await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", citizenIds);
      citizens?.forEach((c) => citizenMap.set(c.id, c.full_name));
    }

    const { data: allReportsForCount } = await supabase
      .from("v_reports_masked")
      .select("status")
      .eq("assigned_dept_id", profile.department_id);

    const counts = {
      assigned:
        allReportsForCount?.filter((r) => r.status === "assigned").length || 0,
      in_progress:
        allReportsForCount?.filter((r) => r.status === "in_progress").length ||
        0,
      resolved:
        allReportsForCount?.filter((r) => r.status === "resolved").length || 0,
    };

    const reports: ReportListItem[] = allReports.map((r) => ({
      id: r.id!,
      title: r.title ?? "Untitled",
      sub_category: r.sub_category || "Unknown",
      status: (r.status ?? "assigned") as ReportStatus,
      created_at: r.created_at ?? new Date().toISOString(),
      citizen_name: r.is_anonymous
        ? "পরিচয় গোপন"
        : citizenMap.get(r.citizen_id as string) || "Unknown",
      is_emergency: r.is_emergency ?? false,
      upvote_count: r.upvote_count ?? 0,
    }));

    return { reports, total: reports.length, counts };
  } catch (error) {
    console.error("Error fetching assigned reports:", error);
    return null;
  }
}
