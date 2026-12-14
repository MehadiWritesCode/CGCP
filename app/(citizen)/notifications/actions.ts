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

//  app/(citizen)/notifications/actions.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getT } from "@/lib/i18n/server";

// Validate that userId is a proper UUID before touching the DB
const UserIdSchema = z.string().uuid();

export async function markAllNotificationsRead(userId: string): Promise<void> {
  // Reject malformed input before it reaches Supabase
  const parsed = UserIdSchema.safeParse(userId);
  if (!parsed.success) {
    console.error("[citizen-notifications] markAllRead: invalid userId");
    throw new Error((await getT())("nt.errBadRequest"));
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", parsed.data)
    .eq("is_read", false);

  if (error) {
    console.error("[citizen-notifications] markAllRead error:", error.message);
    throw new Error((await getT())("nt.errUpdate"));
  }

  revalidatePath("/notifications");
}
