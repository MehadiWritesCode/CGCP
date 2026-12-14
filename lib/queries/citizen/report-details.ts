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

// lib/queries/citizen/report-details.ts
import { createClient } from "@/lib/supabase/server";
import {
  ReportDetailSchema,
  type ReportDetail,
} from "@/lib/schemas/citizen/report-details";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { getT } from "@/lib/i18n/server";

export type ReportDetailResult =
  | { data: ReportDetail; hasUpvoted: boolean; error: null }
  | {
      data: null;
      hasUpvoted: false;
      error: "NOT_FOUND" | "UNAUTHORIZED" | "PARSE_ERROR";
    };

export async function getReportDetail(
  reportId: string,
): Promise<ReportDetailResult> {
  const supabase = await createClient();

  // 1. Auth check — bail early, no DB round-trip
  const user = await getCurrentUser();

  if (!user) {
    return { data: null, hasUpvoted: false, error: "UNAUTHORIZED" };
  }
  // 2. Fetch report + relations and the upvote flag IN PARALLEL (independent queries).
  //    citizen_id filter is the ownership guard — if ID doesn't match, row = null
  const reportQuery = supabase
    .from("reports")
    .select(
      `
      id,
      title,
      description,
      status,
      sub_category,
      is_emergency,
      is_anonymous,
      address,
      district,
      division,
      upazila,
      latitude,
      longitude,
      view_count,
      upvote_count,
      ai_verdict,
      ai_verified,
      ai_confidence_score,
      ai_checked_at,
      matched_report:matched_report_id (
        id,
        title,
        status,
        is_anonymous,
        citizen:citizen_id ( full_name )
      ),
      resolution_note,
      assigned_at,
      resolved_at,
      created_at,
      updated_at,
      report_media ( id, public_url, media_type ),
      report_updates (
        id,
        note,
        is_public,
        new_status,
        created_at,
        updated_by:profiles!report_updates_updated_by_fkey ( full_name, role )
      ),
      departments:assigned_dept_id ( name, type, head_phone )
      `,
    )
    .eq("id", reportId)
    .eq("citizen_id", user.id)
    .order("created_at", {
      referencedTable: "report_updates",
      ascending: false,
    })
    .single();

  const upvoteQuery = supabase
    .from("report_upvotes")
    .select("id", { count: "exact", head: true })
    .eq("report_id", reportId)
    .eq("citizen_id", user.id);

  const [{ data: raw, error: dbError }, { count }] = await Promise.all([
    reportQuery,
    upvoteQuery,
  ]);

  if (dbError || !raw) {
    return { data: null, hasUpvoted: false, error: "NOT_FOUND" };
  }

  // NOTE: view counting is intentionally NOT done here. A write during render
  // fired on every render (incl. router.refresh) and could be dropped on
  // serverless. It is now recorded once per visit via POST /api/reports/[id]/view.

  const hasUpvoted = (count ?? 0) > 0;

  // 5. Flatten the matched_report relation into the shape the schema
  //    expects, redacting the reporter's identity when that original
  //    report was submitted anonymously.
  //    Supabase can return a to-one relation as an object or a
  //    single-item array depending on FK inference, so handle both.
  type RawMatchedReport = {
    id: string;
    title: string;
    status: string;
    is_anonymous: boolean;
    citizen:
      | { full_name: string | null }
      | { full_name: string | null }[]
      | null;
  };

  const rawMatched = raw.matched_report as
    | RawMatchedReport
    | RawMatchedReport[]
    | null;

  const matchedReportRaw = Array.isArray(rawMatched)
    ? (rawMatched[0] ?? null)
    : rawMatched;

  const unknownPerson = (await getT())("rd.unknownPerson");
  const matched_report = matchedReportRaw
    ? {
        id: matchedReportRaw.id,
        title: matchedReportRaw.title,
        status: matchedReportRaw.status,
        is_anonymous: matchedReportRaw.is_anonymous,
        reporter_name: matchedReportRaw.is_anonymous
          ? unknownPerson
          : (Array.isArray(matchedReportRaw.citizen)
              ? matchedReportRaw.citizen[0]?.full_name
              : matchedReportRaw.citizen?.full_name) || unknownPerson,
      }
    : null;

  // 6. Validate shape at runtime — catch any schema drift early
  const parsed = ReportDetailSchema.safeParse({ ...raw, matched_report });

  if (!parsed.success) {
    console.error("[getReportDetail] Schema mismatch:", parsed.error.flatten());
    return { data: null, hasUpvoted: false, error: "PARSE_ERROR" };
  }

  return { data: parsed.data, hasUpvoted, error: null };
}
