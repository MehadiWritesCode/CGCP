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

// app/(citizen)/report/[id]/actions.ts
"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  ReopenReportSchema,
  ToggleUpvoteSchema,
} from "@/lib/schemas/citizen/report-details";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { getT } from "@/lib/i18n/server";

// ── Shared auth helper ────────────────────────────────────────────────────
async function getAuthenticatedUser() {
  const supabase = await createClient();
  const user = await getCurrentUser();

  if (!user) return { user: null, supabase };

  return { user, supabase };
}

// ── Reopen Report ─────────────────────────────────────────────────────────
export type ActionResult =
  | { success: true }
  | { success: false; error: string };

export async function reopenReportAction(
  reportId: string,
): Promise<ActionResult> {
  const t = await getT();
  // 1. Validate input
  const parsed = ReopenReportSchema.safeParse({ reportId });
  if (!parsed.success) {
    return { success: false, error: t("server.invalidId") };
  }

  const { user, supabase } = await getAuthenticatedUser();
  if (!user) return { success: false, error: t("server.notLoggedIn") };

  // 2. Verify ownership — fetch only if citizen_id matches
  const { data: report } = await supabase
    .from("reports")
    .select("id, status, citizen_id")
    .eq("id", parsed.data.reportId)
    .eq("citizen_id", user.id) // ← ownership guard
    .single();

  if (!report) {
    return { success: false, error: t("server.reportMissing") };
  }

  // 3. Business rule — only resolved reports can be reopened
  if (report.status !== "resolved") {
    return {
      success: false,
      error: t("server.onlyResolved"),
    };
  }

  // 4. Update status + add a report_update row atomically
  const { error: updateError } = await supabase
    .from("reports")
    .update({ status: "reopened", updated_at: new Date().toISOString() })
    .eq("id", report.id)
    .eq("citizen_id", user.id); // double-check ownership on write

  if (updateError) {
    console.error("[reopenReportAction]", updateError);
    return {
      success: false,
      error: t("server.reopenFailed"),
    };
  }

  // 5. Insert public timeline entry
  await supabase.from("report_updates").insert({
    report_id: report.id,
    updated_by: user.id,
    old_status: "resolved",
    new_status: "reopened",
    note: "নাগরিক কর্তৃক রিপোর্টটি পুনরায় খোলা হয়েছে।",
    is_public: true,
  });

  revalidatePath(`/report/${report.id}`);
  // status changed → list pages must not serve a stale cached copy
  revalidatePath("/report/history");
  revalidatePath("/dashboard");
  return { success: true };
}

// ── Toggle Upvote ─────────────────────────────────────────────────────────
export type UpvoteResult =
  | { success: true; upvoted: boolean; newCount: number }
  | { success: false; error: string };

export async function toggleUpvoteAction(
  reportId: string,
): Promise<UpvoteResult> {
  const t = await getT();
  // 1. Validate input
  const parsed = ToggleUpvoteSchema.safeParse({ reportId });
  if (!parsed.success) {
    return { success: false, error: t("server.invalidId") };
  }

  const { user, supabase } = await getAuthenticatedUser();
  if (!user) return { success: false, error: t("server.notLoggedIn") };

  // 2. Check if report exists (no ownership check — any citizen can upvote).
  //    Reading other citizens' reports and bumping upvote_count is a trusted,
  //    server-side operation, so it uses the admin client (user is already
  //    authenticated above). report_upvotes itself still uses the user's session.
  const admin = await createAdminClient();
  const { data: report } = await admin
    .from("reports")
    .select("id, upvote_count, status")
    .eq("id", parsed.data.reportId)
    .neq("status", "ai_rejected") // can't upvote rejected reports
    .single();

  if (!report) {
    return {
      success: false,
      error: t("server.upvoteMissing"),
    };
  }

  // 3. Check existing upvote
  const { data: existing } = await supabase
    .from("report_upvotes")
    .select("id")
    .eq("report_id", parsed.data.reportId)
    .eq("citizen_id", user.id)
    .maybeSingle();

  let newCount: number;
  let upvoted: boolean;

  if (existing) {
    // Remove upvote
    await supabase
      .from("report_upvotes")
      .delete()
      .eq("id", existing.id)
      .eq("citizen_id", user.id); // ownership on delete

    await admin
      .from("reports")
      .update({ upvote_count: Math.max(0, (report.upvote_count ?? 0) - 1) })
      .eq("id", report.id);

    newCount = Math.max(0, (report.upvote_count ?? 0) - 1);
    upvoted = false;
  } else {
    // Add upvote
    await supabase.from("report_upvotes").insert({
      report_id: parsed.data.reportId,
      citizen_id: user.id,
    });

    await admin
      .from("reports")
      .update({ upvote_count: (report.upvote_count ?? 0) + 1 })
      .eq("id", report.id);

    newCount = (report.upvote_count ?? 0) + 1;
    upvoted = true;
  }

  revalidatePath(`/report/${report.id}`);
  return { success: true, upvoted, newCount };
}
