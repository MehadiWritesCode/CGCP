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

import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendPushToUser } from "@/lib/push/send";
import { DEPARTMENT_ROLES } from "@/lib/auth/roles";

const MAX_STAFF_RECIPIENTS = 20;
const BODY_MAX_CHARS = 100;

interface ChatPushInput {
  conversationId: string;
  citizenId: string;
  departmentId: string;
  senderId: string;
  senderRole: string;
  senderName: string;
  /** Message text; empty for image-only messages */
  text: string;
}

/**
 * Push a "new chat message" notification to the other side of a conversation.
 *  - citizen wrote      -> every staff member of that department
 *  - department/admin   -> the citizen
 *
 * Push only (no row in `notifications`): one row per chat message would flood
 * the notification list. Called from after(), so it never delays sending.
 */
export async function pushChatMessage(input: ChatPushInput) {
  const body =
    (input.text
      ? input.text.length > BODY_MAX_CHARS
        ? `${input.text.slice(0, BODY_MAX_CHARS)}…`
        : input.text
      : "📷 ছবি পাঠিয়েছেন") || "নতুন বার্তা";
  const tag = `chat:${input.conversationId}`;
  const supabase = await createAdminClient();

  if (input.senderRole === "citizen") {
    const { data: staff, error } = await supabase
      .from("profiles")
      .select("id")
      .eq("department_id", input.departmentId)
      .in("role", [...DEPARTMENT_ROLES])
      .neq("id", input.senderId)
      .limit(MAX_STAFF_RECIPIENTS);

    if (error) {
      console.error("[chat-push] staff lookup failed:", error.message);
      return;
    }

    await Promise.all(
      (staff ?? []).map((s) =>
        sendPushToUser(s.id, {
          title: input.senderName || "নাগরিক",
          body,
          url: "/department/chat",
          tag,
        }),
      ),
    );
    return;
  }

  if (input.citizenId === input.senderId) return;

  const { data: dept } = await supabase
    .from("departments")
    .select("name")
    .eq("id", input.departmentId)
    .maybeSingle();

  await sendPushToUser(input.citizenId, {
    title: dept?.name || input.senderName || "CGCP",
    body,
    url: "/chat",
    tag,
  });
}
