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
import { getT } from "@/lib/i18n/server";
import { ACTIVE_STATUSES } from "@/components/citizen/report/report-history/config";
import {
  ReportHistoryRowSchema,
  CitizenProfileSchema,
  type ReportHistoryRow,
  type ReportStatus,
  type CitizenProfile,
} from "@/lib/schemas/citizen/report-history";

export const HISTORY_PAGE_SIZE = 20;

export interface ReportHistoryPage {
  reports: ReportHistoryRow[];
  hasMore: boolean;
}

/**
 * One page of the citizen's reports (newest first).
 * Fetches `limit + 1` rows to know whether another page exists without a count query.
 */
export async function fetchCitizenReportsPage(
  citizenId: string,
  offset = 0,
  limit = HISTORY_PAGE_SIZE,
): Promise<ReportHistoryPage> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("reports")
    .select(
      "id, title, status, sub_category, created_at, address, is_emergency, is_anonymous, upvote_count, view_count",
    )
    .eq("citizen_id", citizenId)
    .order("created_at", { ascending: false })
    .order("id", { ascending: false }) // stable tie-breaker for pagination
    .range(offset, offset + limit); // inclusive → limit + 1 rows

  if (error) {
    console.error(
      "[citizen-report-history] fetchCitizenReportsPage error:",
      error.message,
    );
    throw new Error((await getT())("rh.errList"));
  }

  const rows = data ?? [];
  const hasMore = rows.length > limit;

  const parsed = ReportHistoryRowSchema.array().safeParse(
    hasMore ? rows.slice(0, limit) : rows,
  );
  if (!parsed.success) {
    console.error(
      "[citizen-report-history] fetchCitizenReportsPage parse error:",
      parsed.error.flatten(),
    );
    throw new Error((await getT())("rh.errVerify"));
  }

  return { reports: parsed.data, hasMore };
}

export interface ReportCounts {
  total: number;
  resolved: number;
  pending: number;
}

/**
 * Summary numbers via 3 parallel COUNT(*) head queries — no rows are transferred,
 * so cost stays flat no matter how many reports the citizen has.
 */
export async function fetchCitizenReportCounts(
  citizenId: string,
): Promise<ReportCounts> {
  const supabase = await createClient();

  const count = (statuses?: ReportStatus[]) => {
    let q = supabase
      .from("reports")
      .select("id", { count: "exact", head: true })
      .eq("citizen_id", citizenId);
    if (statuses) q = q.in("status", statuses);
    return q;
  };

  const [total, resolved, pending] = await Promise.all([
    count(),
    count(["resolved"]),
    count([...ACTIVE_STATUSES]),
  ]);

  const err = total.error ?? resolved.error ?? pending.error;
  if (err) {
    console.error("[citizen-report-history] counts error:", err.message);
    throw new Error((await getT())("rh.errList"));
  }

  return {
    total: total.count ?? 0,
    resolved: resolved.count ?? 0,
    pending: pending.count ?? 0,
  };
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
