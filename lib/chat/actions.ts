"use server";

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

import { after } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";

// ─────────────────────────────────────────────
// TYPES
// ─────────────────────────────────────────────
interface ConversationSummary {
  id: string;
  citizenId: string;
  citizenName: string;
  departmentId: string;
  departmentName: string;
  departmentType: string;
  lastMessageAt: string | null;
  lastMessagePreview: string | null;
  unreadCount: number;
}

interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderRole: string;
  senderName: string;
  content: string | null;
  mediaUrl: string | null;
  mediaType: string | null;
  reportId: string | null;
  isRead: boolean;
  createdAt: string;
}

interface ConversationHistoryPage {
  messages: ChatMessage[];
  hasMore: boolean;
}

const HISTORY_PAGE_SIZE = 40;

// ─────────────────────────────────────────────
// Get or create a conversation between the current citizen and a department
// ─────────────────────────────────────────────
export async function getOrCreateConversation(departmentId: string) {
  const supabase = await createClient();

  try {
    const user = await getCurrentUser();

    if (!user) throw new Error("Not authenticated");

    // Try to find an existing conversation first
    const { data: existing } = await supabase
      .from("chat_conversations")
      .select("id")
      .eq("citizen_id", user.id)
      .eq("department_id", departmentId)
      .maybeSingle();

    if (existing) {
      return { success: true, conversationId: existing.id };
    }

    // None exists — create one
    const { data: created, error } = await supabase
      .from("chat_conversations")
      .insert({
        citizen_id: user.id,
        department_id: departmentId,
      })
      .select("id")
      .single();

    if (error) throw error;

    return { success: true, conversationId: created.id };
  } catch (error) {
    console.error("[chat] getOrCreateConversation failed:", error);
    return { success: false, conversationId: null };
  }
}

// ─────────────────────────────────────────────
// Get all conversations for the current user (citizen OR department staff OR admin)
// ─────────────────────────────────────────────
export async function getMyConversations(): Promise<ConversationSummary[]> {
  const supabase = await createClient();

  try {
    const user = await getCurrentUser();

    if (!user) return [];

    const { data: profile } = await supabase
      .from("profiles")
      .select("role, department_id")
      .eq("id", user.id)
      .single();

    if (!profile) return [];

    let query = supabase
      .from("chat_conversations")
      .select("id, citizen_id, department_id, last_message_at")
      .order("last_message_at", { ascending: false, nullsFirst: false });

    if (profile.role === "citizen") {
      query = query.eq("citizen_id", user.id);
    } else if (profile.role === "admin") {
      // admin sees all — no filter
    } else if (profile.department_id) {
      // department staff — only their department's conversations
      query = query.eq("department_id", profile.department_id);
    } else {
      return [];
    }

    const { data: conversations, error } = await query;
    if (error) throw error;
    if (!conversations || conversations.length === 0) return [];

    // Batch-fetch citizen names + department names
    const citizenIds = [...new Set(conversations.map((c) => c.citizen_id))];
    const departmentIds = [
      ...new Set(conversations.map((c) => c.department_id)),
    ];

    const [
      { data: citizens },
      { data: departments },
      { data: previews, error: previewError },
    ] = await Promise.all([
      supabase.from("profiles").select("id, full_name").in("id", citizenIds),
      supabase
        .from("departments")
        .select("id, name, type")
        .in("id", departmentIds),
      // Last-message preview + unread count computed in the database (one
      // round trip, no message rows transferred). See the SQL migration.
      supabase.rpc("get_conversation_previews", {
        p_conversation_ids: conversations.map((c) => c.id),
      }),
    ]);

    if (previewError) {
      // Degrade gracefully (no previews/badges) instead of an empty chat list
      console.error("[chat] get_conversation_previews failed:", previewError);
    }

    const citizenMap = new Map(citizens?.map((c) => [c.id, c.full_name]) || []);
    const deptMap = new Map(
      departments?.map((d) => [d.id, { name: d.name, type: d.type }]) || [],
    );

    const previewMap = new Map<string, string | null>();
    const unreadMap = new Map<string, number>();
    for (const p of previews ?? []) {
      previewMap.set(p.conversation_id, p.last_message_preview);
      unreadMap.set(p.conversation_id, Number(p.unread_count) || 0);
    }

    return conversations.map((c) => {
      const dept = deptMap.get(c.department_id);
      return {
        id: c.id,
        citizenId: c.citizen_id,
        citizenName: citizenMap.get(c.citizen_id) || "Unknown Citizen",
        departmentId: c.department_id,
        departmentName: dept?.name || "Unknown Department",
        departmentType: dept?.type || "",
        lastMessageAt: c.last_message_at,
        lastMessagePreview: previewMap.get(c.id) || null,
        unreadCount: unreadMap.get(c.id) || 0,
      };
    });
  } catch (error) {
    console.error("[chat] getMyConversations failed:", error);
    return [];
  }
}

// ─────────────────────────────────────────────
// Get full message history for a conversation
// ─────────────────────────────────────────────
export async function getConversationHistory(
  conversationId: string,
  options?: { before?: string; limit?: number },
): Promise<ConversationHistoryPage> {
  const supabase = await createClient();
  const limit = options?.limit ?? HISTORY_PAGE_SIZE;

  try {
    // Newest first so LIMIT keeps the latest messages; reversed below.
    // `before` = created_at of the oldest message already on screen.
    let query = supabase
      .from("chat_messages")
      .select(
        "id, conversation_id, sender_id, sender_role, content, media_url, media_type, report_id, is_read, created_at",
      )
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: false })
      .limit(limit + 1);

    if (options?.before) query = query.lt("created_at", options.before);

    const { data: rows, error } = await query;

    if (error) throw error;
    if (!rows || rows.length === 0) return { messages: [], hasMore: false };

    const hasMore = rows.length > limit;
    const messages = (hasMore ? rows.slice(0, limit) : rows).reverse();

    const senderIds = [...new Set(messages.map((m) => m.sender_id))];
    const { data: senders } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", senderIds);

    const senderMap = new Map(senders?.map((s) => [s.id, s.full_name]) || []);

    return {
      hasMore,
      messages: messages.map((m) => ({
        id: m.id,
        conversationId: m.conversation_id,
        senderId: m.sender_id,
        senderRole: m.sender_role,
        senderName: senderMap.get(m.sender_id) || "Unknown",
        content: m.content,
        mediaUrl: m.media_url,
        mediaType: m.media_type,
        reportId: m.report_id,
        isRead: m.is_read,
        createdAt: m.created_at,
      })),
    };
  } catch (error) {
    console.error("[chat] getConversationHistory failed:", error);
    return { messages: [], hasMore: false };
  }
}

// ─────────────────────────────────────────────
// Send a message in a conversation
// ─────────────────────────────────────────────
export async function sendMessage(
  conversationId: string,
  content: string,
  options?: { mediaUrl?: string; mediaType?: string; reportId?: string },
) {
  const supabase = await createClient();

  try {
    const user = await getCurrentUser();

    if (!user) throw new Error("Not authenticated");

    const [{ data: profile }, { data: conversation }] = await Promise.all([
      supabase
        .from("profiles")
        .select("role, full_name")
        .eq("id", user.id)
        .single(),
      supabase
        .from("chat_conversations")
        .select("citizen_id, department_id")
        .eq("id", conversationId)
        .maybeSingle(),
    ]);

    if (!profile) throw new Error("Profile not found");

    // Never store an empty message (e.g. an image upload that failed on the client)
    const text = content.trim();
    if (!text && !options?.mediaUrl) {
      return { success: false as const };
    }

    const senderRole =
      profile.role === "citizen"
        ? "citizen"
        : profile.role === "admin"
          ? "admin"
          : "department";

    const { data: inserted, error: insertError } = await supabase
      .from("chat_messages")
      .insert({
        conversation_id: conversationId,
        sender_id: user.id,
        sender_role: senderRole,
        content: text,
        media_url: options?.mediaUrl || null,
        media_type: options?.mediaType || null,
        report_id: options?.reportId || null,
      })
      .select(
        "id, conversation_id, sender_id, sender_role, content, media_url, media_type, report_id, is_read, created_at",
      )
      .single();

    if (insertError) throw insertError;

    // Bump last_message_at on the conversation so lists sort correctly
    const { error: updateError } = await supabase
      .from("chat_conversations")
      .update({ last_message_at: new Date().toISOString() })
      .eq("id", conversationId);

    if (updateError) {
      console.error(
        "[chat] Failed to bump last_message_at:",
        updateError.message,
      );
    }

    // Push the other side AFTER the response is sent, so it never slows the
    // sender down. Lazy import: a push/VAPID config problem must not be able
    // to break chat itself.
    if (conversation) {
      const pushInput = {
        conversationId,
        citizenId: conversation.citizen_id,
        departmentId: conversation.department_id,
        senderId: user.id,
        senderRole,
        senderName: profile.full_name ?? "",
        text,
      };
      after(async () => {
        try {
          const { pushChatMessage } = await import("@/lib/chat/notify");
          await pushChatMessage(pushInput);
        } catch (err) {
          console.error("[chat] push notification failed:", err);
        }
      });
    }

    // Returned so the sender sees their own message immediately, without
    // waiting for the realtime echo (which can lag or drop on mobile data).
    const message: ChatMessage = {
      id: inserted.id,
      conversationId: inserted.conversation_id,
      senderId: inserted.sender_id,
      senderRole: inserted.sender_role,
      senderName: profile.full_name ?? "",
      content: inserted.content,
      mediaUrl: inserted.media_url,
      mediaType: inserted.media_type,
      reportId: inserted.report_id,
      isRead: inserted.is_read,
      createdAt: inserted.created_at,
    };

    return { success: true as const, message };
  } catch (error) {
    console.error("[chat] sendMessage failed:", error);
    return { success: false as const };
  }
}

// ─────────────────────────────────────────────
// Look up one sender's display name (for messages that arrive live over
// realtime, where the row itself carries only the sender's id)
// ─────────────────────────────────────────────
export async function getSenderName(senderId: string): Promise<string> {
  const supabase = await createClient();

  try {
    const user = await getCurrentUser();
    if (!user) return "";

    const { data } = await supabase
      .from("profiles")
      .select("full_name")
      .eq("id", senderId)
      .maybeSingle();

    return data?.full_name ?? "";
  } catch (error) {
    console.error("[chat] getSenderName failed:", error);
    return "";
  }
}

// ─────────────────────────────────────────────
// Mark all unread messages (from the other side) as read
// ─────────────────────────────────────────────
export async function markMessagesRead(conversationId: string) {
  const supabase = await createClient();

  try {
    const user = await getCurrentUser();

    if (!user) throw new Error("Not authenticated");

    const { error } = await supabase
      .from("chat_messages")
      .update({ is_read: true })
      .eq("conversation_id", conversationId)
      .neq("sender_id", user.id)
      .eq("is_read", false);

    if (error) throw error;

    return { success: true };
  } catch (error) {
    console.error("[chat] markMessagesRead failed:", error);
    return { success: false };
  }
}

// ─────────────────────────────────────────────
// Set / clear typing status for the current user in a conversation
// ─────────────────────────────────────────────
export async function setTypingStatus(
  conversationId: string,
  isTyping: boolean,
) {
  const supabase = await createClient();

  try {
    const user = await getCurrentUser();

    if (!user) throw new Error("Not authenticated");

    const { error } = await supabase.from("chat_typing_status").upsert(
      {
        conversation_id: conversationId,
        user_id: user.id,
        is_typing: isTyping,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "conversation_id,user_id" },
    );

    if (error) throw error;

    return { success: true };
  } catch (error) {
    console.error("[chat] setTypingStatus failed:", error);
    return { success: false };
  }
}
