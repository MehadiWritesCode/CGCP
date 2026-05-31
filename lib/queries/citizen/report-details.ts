// lib/queries/citizen/report-details.ts
import { createClient } from "@/lib/supabase/server";
import {
  ReportDetailSchema,
  type ReportDetail,
} from "@/lib/schemas/citizen/report-details";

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
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { data: null, hasUpvoted: false, error: "UNAUTHORIZED" };
  }

  // 2. Fetch report + relations in one query
  //    citizen_id filter is the ownership guard — if ID doesn't match, row = null
  const { data: raw, error: dbError } = await supabase
    .from("reports")
    .select(
      `
      id,
      title,
      description,
      status,
      category,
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
    .eq("citizen_id", user.id) // ← ownership guard
    .order("created_at", {
      referencedTable: "report_updates",
      ascending: false,
    })
    .single();

  if (dbError || !raw) {
    return { data: null, hasUpvoted: false, error: "NOT_FOUND" };
  }

  supabase.rpc("increment_report_view", { report_id: reportId }).then(() => {});

  // 4. Check if current user has upvoted
  const { count } = await supabase
    .from("report_upvotes")
    .select("id", { count: "exact", head: true })
    .eq("report_id", reportId)
    .eq("citizen_id", user.id);

  const hasUpvoted = (count ?? 0) > 0;

  // 5. Validate shape at runtime — catch any schema drift early
  const parsed = ReportDetailSchema.safeParse(raw);

  if (!parsed.success) {
    console.error("[getReportDetail] Schema mismatch:", parsed.error.flatten());
    return { data: null, hasUpvoted: false, error: "PARSE_ERROR" };
  }

  return { data: parsed.data, hasUpvoted, error: null };
}
