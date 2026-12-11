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
import { getCurrentUser } from "@/lib/auth/getCurrentUser";

export async function getInProgressReports() {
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

    const { data: reports } = await supabase
      .from("v_reports_masked")
      .select(
        "id, title, sub_category, status, created_at, updated_at, citizen_id, is_anonymous, upvote_count, is_emergency",
      )
      .eq("assigned_dept_id", profile.department_id)
      .eq("status", "in_progress")
      .order("is_emergency", { ascending: false })
      .order("upvote_count", { ascending: false })
      .order("updated_at", { ascending: false });

    if (!reports) return [];

    const citizenIds = [
      ...new Set(
        reports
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

    return reports.map((r) => ({
      ...r,
      citizen_name: r.is_anonymous
        ? "পরিচয় গোপন"
        : citizenMap.get(r.citizen_id as string) || "Unknown",
      days_in_progress: Math.round(
        (new Date().getTime() - new Date(r.updated_at ?? "").getTime()) /
          (1000 * 60 * 60 * 24),
      ),
    }));
  } catch (error) {
    console.error("Error fetching in-progress reports:", error);
    return null;
  }
}
