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

// lib/queries/citizen-notifications/index.ts

import "server-only";

import { createClient } from "@/lib/supabase/server";
import { getT } from "@/lib/i18n/server";
import {
  NotificationRowSchema,
  type NotificationRow,
} from "@/lib/schemas/citizen/notification";

export async function fetchUserNotifications(
  userId: string,
): Promise<NotificationRow[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("notifications")
    .select("id, user_id, type, title, body, is_read, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error(
      "[citizen-notifications] fetchUserNotifications error:",
      error.message,
    );
    throw new Error((await getT())("nt.errLoad"));
  }

  const parsed = NotificationRowSchema.array().safeParse(data ?? []);
  if (!parsed.success) {
    console.error(
      "[citizen-notifications] fetchUserNotifications parse error:",
      parsed.error.flatten(),
    );
    throw new Error((await getT())("rh.errVerify"));
  }

  return parsed.data;
}

export async function fetchProfileName(userId: string): Promise<string | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", userId)
    .single();

  if (error) {
    // Non-fatal — page renders fine without a name
    console.error(
      "[citizen-notifications] fetchProfileName error:",
      error.message,
    );
    return null;
  }

  return typeof data?.full_name === "string" ? data.full_name : null;
}
