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

// lib/queries/citizen-report-history/index.ts

import "server-only";

import { createClient } from "@/lib/supabase/server";
import {
  ReportHistoryRowSchema,
  CitizenProfileSchema,
  type ReportHistoryRow,
  type CitizenProfile,
} from "@/lib/schemas/citizen/report-history";

export async function fetchCitizenReports(
  citizenId: string,
): Promise<ReportHistoryRow[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("reports")
    .select(
      "id, title, status, sub_category, created_at, address, is_emergency, is_anonymous, upvote_count, view_count",
    )
    .eq("citizen_id", citizenId)
    .order("created_at", { ascending: false });

  if (error) {
    console.error(
      "[citizen-report-history] fetchCitizenReports error:",
      error.message,
    );
    throw new Error("রিপোর্ট তালিকা লোড করতে সমস্যা হয়েছে।");
  }

  const parsed = ReportHistoryRowSchema.array().safeParse(data ?? []);
  if (!parsed.success) {
    console.error(
      "[citizen-report-history] fetchCitizenReports parse error:",
      parsed.error.flatten(),
    );
    throw new Error("ডেটা যাচাই করতে সমস্যা হয়েছে।");
  }

  return parsed.data;
}

/**
 * Fetches only name + total_reports for the profile header.
 */
export async function fetchCitizenProfile(
  userId: string,
): Promise<CitizenProfile | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("full_name, total_reports")
    .eq("id", userId)
    .single();

  if (error) {
    console.error(
      "[citizen-report-history] fetchCitizenProfile error:",
      error.message,
    );
    return null; // non-fatal
  }

  const parsed = CitizenProfileSchema.safeParse(data);
  if (!parsed.success) {
    console.error(
      "[citizen-report-history] fetchCitizenProfile parse error:",
      parsed.error.flatten(),
    );
    return null;
  }

  return parsed.data;
}
