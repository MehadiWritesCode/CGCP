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

import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";

/**
 * Records ONE view per page visit (called from <ReportViewTracker/>).
 * Keeps writes out of the server render path.
 */
export async function POST(
  _req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;
  if (!z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ error: "invalid_id" }, { status: 400 });
  }

  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const supabase = await createClient();

  // Same rule as the detail page: only the owner can view (and count) it.
  const { data: owned } = await supabase
    .from("reports")
    .select("id")
    .eq("id", id)
    .eq("citizen_id", user.id)
    .maybeSingle();

  if (!owned) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const { error } = await supabase.rpc("increment_report_view", {
    report_id: id,
  });
  if (error) {
    console.error("[api/reports/view]", error.message);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }

  return new NextResponse(null, { status: 204 });
}
