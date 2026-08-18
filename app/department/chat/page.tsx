"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import { getMyConversations } from "@/lib/chat/actions";
import {
  ConversationList,
  type ConversationSummary,
} from "@/components/chat/ConversationList";
import { ChatWindow } from "@/components/chat/ChatWindow";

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
    <div className="flex h-[calc(100vh-4rem)] border border-neutral-200 dark:border-neutral-700 rounded-xl overflow-hidden">
      {/* Left panel: citizen conversation list */}
      <div className="w-full sm:w-80 shrink-0 border-r border-neutral-200 dark:border-neutral-700 flex flex-col">
        <div className="px-4 py-3 border-b border-neutral-200 dark:border-neutral-700">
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

      {/* Right panel: chat window */}
      <div className="flex-1 hidden sm:flex">
        {selected && userId ? (
          <ChatWindow
            conversationId={selected.id}
            currentUserId={userId}
            headerTitle={selected.citizenName}
            headerSubtitle="নাগরিক"
          />
        ) : (
          <div className="flex-1 flex items-center justify-center text-sm text-neutral-400">
            একটি চ্যাট নির্বাচন করুন
          </div>
        )}
      </div>
    </div>
  );
}
