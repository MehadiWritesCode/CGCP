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

export interface DashboardProfile {
  full_name: string;
  total_reports: number;
  is_profile_complete: boolean;
  district: string | null;
}

export interface DashboardReport {
  id: string;
  title: string;
  status: string;
  sub_category: string | null;
  created_at: string;
  district: string | null;
  is_emergency: boolean;
}

export interface DashboardStats {
  total: number;
  pending: number;
  resolved: number;
  emergency: number;
}

export async function getDashboardProfile(
  userId: string,
): Promise<DashboardProfile | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("profiles")
    .select("full_name, total_reports, is_profile_complete, district")
    .eq("id", userId)
    .single();
  return data;
}

export async function getDashboardReports(
  userId: string,
): Promise<DashboardReport[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("reports")
    .select(
      "id, title, status, sub_category, created_at, district, is_emergency",
    )
    .eq("citizen_id", userId)
    .order("created_at", { ascending: false })
    .limit(5);
  return data ?? [];
}

export async function getDashboardStats(
  userId: string,
): Promise<DashboardStats> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("reports")
    .select("status, is_emergency")
    .eq("citizen_id", userId);

  const reports = data ?? [];
  return {
    total: reports.length,
    resolved: reports.filter((r) => r.status === "resolved").length,
    pending: reports.filter((r) =>
      ["pending", "ai_verified", "assigned", "in_progress"].includes(r.status),
    ).length,
    emergency: reports.filter((r) => r.is_emergency).length,
  };
}
