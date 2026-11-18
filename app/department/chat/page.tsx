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

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { getMyConversations } from "@/lib/chat/actions";
import {
  ConversationList,
  type ConversationSummary,
} from "@/components/chat/ConversationList";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { cn } from "@/lib/utils";

export default function DepartmentChatPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [selected, setSelected] = useState<ConversationSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  const refreshConversations = useCallback(async () => {
    const data = await getMyConversations();
    setConversations(data);
    return data;
  }, []);

  useEffect(() => {
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      setUserId(user?.id ?? null);

      const convos = await refreshConversations();
      setLoading(false);
      if (convos.length > 0) setSelected(convos[0]);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Poll conversation list periodically so unread badges / new chats
  // from citizens show up even while staff is viewing a different thread
  useEffect(() => {
    const interval = setInterval(() => {
      refreshConversations();
    }, 15000);
    return () => clearInterval(interval);
  }, [refreshConversations]);

  return (
    // Below md, this layout has a fixed 57px mobile header AND a fixed
    // 4rem bottom nav, both of which were overlapping this h-[100dvh]
    // panel — hiding the chat input behind the bottom nav. Subtract both
    // explicitly, and use the same md breakpoint the layout's own Mobile
    // Header/Sidebar/BottomNav use (was mismatched at sm before). At
    // >=md the fixed bars are replaced by the ~4rem desktop topbar.
    <div className="flex h-[calc(100dvh-57px-4rem-env(safe-area-inset-bottom))] md:h-[calc(100vh-4rem)] w-full overflow-hidden md:border md:border-neutral-200 md:rounded-xl">
      {/* Left panel: citizen conversation list. Hidden on mobile once a
          chat is open; ChatWindow's back button returns here. */}
      <div
        className={cn(
          "w-full md:w-80 shrink-0 border-r border-neutral-200 flex-col min-h-0",
          selected ? "hidden md:flex" : "flex",
        )}
      >
        <div className="px-4 py-3 border-b border-neutral-200 shrink-0">
          <h2 className="font-semibold text-sm">ইনবক্স</h2>
          <p className="text-xs text-neutral-400">নাগরিকদের বার্তা</p>
        </div>

        <ConversationList
          conversations={conversations}
          selectedId={selected?.id ?? null}
          onSelect={setSelected}
          viewAs="staff"
          loading={loading}
        />
      </div>

      {/* Right panel: chat window. Full-width takeover on mobile; on
          larger screens the panel is capped at max-w-3xl and centered so
          it doesn't stretch into a huge empty void on wide monitors. */}
      <div
        className={cn(
          "flex-1 min-h-0 min-w-0 justify-center bg-neutral-100",
          selected ? "flex" : "hidden md:flex",
        )}
      >
        <div className="w-full max-w-3xl h-full min-h-0 flex flex-col">
          {selected && userId ? (
            <ChatWindow
              conversationId={selected.id}
              currentUserId={userId}
              headerTitle={selected.citizenName}
              headerSubtitle="নাগরিক"
              onBack={() => setSelected(null)}
            />
          ) : (
            <div className="flex-1 flex items-center justify-center text-sm text-neutral-400 text-center px-6">
              একটি চ্যাট নির্বাচন করুন
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
