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

// lib/queries/public-stats/index.ts

import "server-only";

import { createClient } from "@/lib/supabase/client";
import {
  ReportRowSchema,
  MonthlyRowSchema,
  type ReportRow,
  type MonthlyRow,
} from "@/lib/schemas/public-stats";

// ── Date helpers (computed once per request) ──────────────────────────────────

function getMonthBounds() {
  const now = new Date();
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return {
    thisMonthStartISO: thisMonthStart.toISOString(),
    lastMonthStartISO: lastMonthStart.toISOString(),
    thisMonthStartISOForLt: thisMonthStart.toISOString(),
  };
}

// ── Individual query functions ────────────────────────────────────────────────

export async function fetchAllReports(): Promise<ReportRow[]> {
  const supabase = await createClient();

  const { data, error } = await supabase.from("reports").select(
    // Only columns that actually exist in the reports table (per database.types.ts)
    "id, status, sub_category, division, district, upazila, union_or_ward, is_emergency, created_at, resolved_at, assigned_dept_id, ai_verified, ai_verdict, ai_checked_at, ai_confidence_score",
  );

  if (error) {
    console.error("[public-stats] fetchAllReports error:", error.message);
    throw new Error("প্রতিবেদন লোড করতে সমস্যা হয়েছে।");
  }

  const parsed = ReportRowSchema.array().safeParse(data ?? []);
  if (!parsed.success) {
    console.error(
      "[public-stats] fetchAllReports parse error:",
      parsed.error.flatten(),
    );
    throw new Error("ডেটা যাচাই করতে সমস্যা হয়েছে।");
  }

  return parsed.data;
}

export async function fetchThisMonthReports(): Promise<MonthlyRow[]> {
  const supabase = await createClient();
  const { thisMonthStartISO } = getMonthBounds();

  const { data, error } = await supabase
    .from("reports")
    .select("id, status")
    .gte("created_at", thisMonthStartISO);

  if (error) {
    console.error("[public-stats] fetchThisMonthReports error:", error.message);
    throw new Error("এই মাসের তথ্য লোড করতে সমস্যা হয়েছে।");
  }

  const parsed = MonthlyRowSchema.array().safeParse(data ?? []);
  if (!parsed.success) {
    console.error(
      "[public-stats] fetchThisMonthReports parse error:",
      parsed.error.flatten(),
    );
    throw new Error("ডেটা যাচাই করতে সমস্যা হয়েছে।");
  }

  return parsed.data;
}

export async function fetchLastMonthReports(): Promise<MonthlyRow[]> {
  const supabase = await createClient();
  const { lastMonthStartISO, thisMonthStartISOForLt } = getMonthBounds();

  const { data, error } = await supabase
    .from("reports")
    .select("id, status")
    .gte("created_at", lastMonthStartISO)
    .lt("created_at", thisMonthStartISOForLt);

  if (error) {
    console.error("[public-stats] fetchLastMonthReports error:", error.message);
    throw new Error("গত মাসের তথ্য লোড করতে সমস্যা হয়েছে।");
  }

  const parsed = MonthlyRowSchema.array().safeParse(data ?? []);
  if (!parsed.success) {
    console.error(
      "[public-stats] fetchLastMonthReports parse error:",
      parsed.error.flatten(),
    );
    throw new Error("ডেটা যাচাই করতে সমস্যা হয়েছে।");
  }

  return parsed.data;
}

export async function fetchTotalUsers(): Promise<number> {
  const supabase = await createClient();

  const { count, error } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true });

  if (error) {
    console.error("[public-stats] fetchTotalUsers error:", error.message);
    throw new Error("ব্যবহারকারী সংখ্যা লোড করতে সমস্যা হয়েছে।");
  }

  return count ?? 0;
}

export async function fetchDepartments(): Promise<
  Array<{
    id: string;
    name: string;
    type: string;
  }>
> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("departments")
    .select("id, name, type");

  if (error) {
    console.error("[public-stats] fetchDepartments error:", error.message);
    throw new Error("বিভাগের তথ্য লোড করতে সমস্যা হয়েছে।");
  }

  return data ?? [];
}

export async function fetchComplaints(): Promise<
  Array<{
    id: string;
    status: string;
    against_dept_id: string | null;
  }>
> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("complaints")
    .select("id, status, against_dept_id");

  if (error) {
    console.error("[public-stats] fetchComplaints error:", error.message);
    throw new Error("অভিযোগের তথ্য লোড করতে সমস্যা হয়েছে।");
  }

  return data ?? [];
}

export async function fetchAnalyticsSnapshots(months: number): Promise<
  Array<{
    snapshot_date: string;
    total_reports: number | null;
    resolved_reports: number | null;
    resolution_rate: number | null;
    emergency_count: number | null;
  }>
> {
  const supabase = await createClient();

  const cutoffDate = new Date();
  cutoffDate.setMonth(cutoffDate.getMonth() - months);

  const { data, error } = await supabase
    .from("analytics_snapshots")
    .select(
      "snapshot_date, total_reports, resolved_reports, resolution_rate, emergency_count",
    )
    .gte("snapshot_date", cutoffDate.toISOString())
    .order("snapshot_date", { ascending: true });

  if (error) {
    console.error(
      "[public-stats] fetchAnalyticsSnapshots error:",
      error.message,
    );
    throw new Error("ঐতিহাসিক তথ্য লোড করতে সমস্যা হয়েছে।");
  }

  return data ?? [];
}
