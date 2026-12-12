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
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import {
  fetchCitizenReportsPage,
  HISTORY_PAGE_SIZE,
} from "@/lib/queries/citizen/report-history";

const QuerySchema = z.object({
  offset: z.coerce.number().int().min(0).max(100_000).default(0),
});

/** GET /api/reports?offset=20 — next page of the signed-in citizen's reports. */
export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const parsed = QuerySchema.safeParse({
    offset: req.nextUrl.searchParams.get("offset") ?? undefined,
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "invalid_offset" }, { status: 400 });
  }

  try {
    const page = await fetchCitizenReportsPage(
      user.id,
      parsed.data.offset,
      HISTORY_PAGE_SIZE,
    );
    return NextResponse.json(page, {
      headers: { "Cache-Control": "no-store" },
    });
  } catch {
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
