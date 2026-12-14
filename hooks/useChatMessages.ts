"use client";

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

import { useEffect, useState, useCallback, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  getConversationHistory,
  getSenderName,
  markMessagesRead,
} from "@/lib/chat/actions";

export interface ChatMessage {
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

interface TypingUser {
  userId: string;
  isTyping: boolean;
}

/**
 * Subscribes to realtime chat_messages + chat_typing_status for a single
 * conversation. Also loads initial history and marks incoming messages read.
 *
 * currentUserId is needed so we can tell whose typing status to ignore
 * (we don't show our own typing indicator back to ourselves).
 */
export function useChatMessages(
  conversationId: string | null,
  currentUserId: string | null,
) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [typingUsers, setTypingUsers] = useState<TypingUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [hasMore, setHasMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const supabase = createClient();
  const channelRef = useRef<ReturnType<typeof supabase.channel> | null>(null);
  // senderId -> display name. Realtime rows carry only the id, so names are
  // remembered from history / sent messages and looked up once for new senders.
  const namesRef = useRef<Map<string, string>>(new Map());
  const lookingUpRef = useRef<Set<string>>(new Set());
  const activeConvRef = useRef<string | null>(conversationId);

  useEffect(() => {
    activeConvRef.current = conversationId;
  }, [conversationId]);

  // Load initial history whenever the conversation changes
  useEffect(() => {
    if (!conversationId) {
      setMessages([]);
      setHasMore(false);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    namesRef.current = new Map();
    lookingUpRef.current = new Set();

    getConversationHistory(conversationId).then((page) => {
      if (!cancelled) {
        for (const m of page.messages) {
          if (m.senderName) namesRef.current.set(m.senderId, m.senderName);
        }
        setMessages(page.messages);
        setHasMore(page.hasMore);
        setLoading(false);
        // Mark anything from the other side as read on open
        markMessagesRead(conversationId);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [conversationId]);

  // Realtime subscription
  useEffect(() => {
    if (!conversationId) return;

    // Clean up any previous channel before subscribing to a new one
    if (channelRef.current) {
      supabase.removeChannel(channelRef.current);
      channelRef.current = null;
    }

    const channel = supabase
      .channel(`chat:${conversationId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "chat_messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const row = payload.new as {
            id: string;
            conversation_id: string;
            sender_id: string;
            sender_role: string;
            content: string | null;
            media_url: string | null;
            media_type: string | null;
            report_id: string | null;
            is_read: boolean;
            created_at: string;
          };

          const knownName = namesRef.current.get(row.sender_id) ?? "";

          setMessages((prev) => {
            // Avoid duplicates (e.g. optimistic insert + realtime echo)
            if (prev.some((m) => m.id === row.id)) return prev;
            return [
              ...prev,
              {
                id: row.id,
                conversationId: row.conversation_id,
                senderId: row.sender_id,
                senderRole: row.sender_role,
                senderName: knownName,
                content: row.content,
                mediaUrl: row.media_url,
                mediaType: row.media_type,
                reportId: row.report_id,
                isRead: row.is_read,
                createdAt: row.created_at,
              },
            ];
          });

          // If the message came from the other participant, mark it read
          // immediately since the conversation is open right now
          if (row.sender_id !== currentUserId) {
            markMessagesRead(conversationId);

            // First message from someone we have no name for yet (e.g. a new
            // staff member): look the name up once and patch their bubbles.
            const senderId = row.sender_id;
            if (!knownName && !lookingUpRef.current.has(senderId)) {
              lookingUpRef.current.add(senderId);
              getSenderName(senderId).then((name) => {
                lookingUpRef.current.delete(senderId);
                if (!name) return;
                namesRef.current.set(senderId, name);
                setMessages((prev) =>
                  prev.map((m) =>
                    m.senderId === senderId && !m.senderName
                      ? { ...m, senderName: name }
                      : m,
                  ),
                );
              });
            }
          }
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "chat_messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const row = payload.new as { id: string; is_read: boolean };
          setMessages((prev) =>
            prev.map((m) =>
              m.id === row.id ? { ...m, isRead: row.is_read } : m,
            ),
          );
        },
      )
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "chat_typing_status",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const row = payload.new as {
            user_id: string;
            is_typing: boolean;
          } | null;
          if (!row || row.user_id === currentUserId) return;

          setTypingUsers((prev) => {
            const others = prev.filter((t) => t.userId !== row.user_id);
            return [
              ...others,
              { userId: row.user_id, isTyping: row.is_typing },
            ];
          });
        },
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      supabase.removeChannel(channel);
      channelRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [conversationId, currentUserId]);

  const isAnyoneTyping = typingUsers.some((t) => t.isTyping);

  // Optimistic append, used by ChatInput right after a successful send
  const appendOptimisticMessage = useCallback((msg: ChatMessage) => {
    setMessages((prev) => {
      if (prev.some((m) => m.id === msg.id)) return prev;
      return [...prev, msg];
    });
  }, []);

  /**
   * Loads the next older page and prepends it. Resolves true when older
   * messages were added (the caller uses that to restore its scroll position).
   */
  const loadOlder = useCallback(async (): Promise<boolean> => {
    const oldest = messages[0]?.createdAt;
    if (!conversationId || !oldest || !hasMore || loadingOlder) return false;

    setLoadingOlder(true);
    try {
      const page = await getConversationHistory(conversationId, {
        before: oldest,
      });
      // User switched conversation while this was loading
      if (activeConvRef.current !== conversationId) return false;

      if (page.messages.length === 0) {
        setHasMore(false);
        return false;
      }

      for (const m of page.messages) {
        if (m.senderName) namesRef.current.set(m.senderId, m.senderName);
      }
      setMessages((prev) => {
        const have = new Set(prev.map((m) => m.id));
        return [...page.messages.filter((m) => !have.has(m.id)), ...prev];
      });
      setHasMore(page.hasMore);
      return true;
    } finally {
      setLoadingOlder(false);
    }
  }, [conversationId, messages, hasMore, loadingOlder]);

  return {
    messages,
    loading,
    isAnyoneTyping,
    appendOptimisticMessage,
    hasMore,
    loadingOlder,
    loadOlder,
  };
}
