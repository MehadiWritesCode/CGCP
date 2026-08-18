"use client";

import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import {
  getMyConversations,
  getOrCreateConversation,
} from "@/lib/chat/actions";
import {
  ConversationList,
  type ConversationSummary,
} from "@/components/chat/ConversationList";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { Building2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface DepartmentOption {
  id: string;
  name: string;
  type: string;
}

export default function CitizenChatPage() {
  const [userId, setUserId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [departments, setDepartments] = useState<DepartmentOption[]>([]);
  const [selected, setSelected] = useState<ConversationSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [showNewChat, setShowNewChat] = useState(false);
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

      const [convos, { data: depts }] = await Promise.all([
        refreshConversations(),
        supabase
          .from("departments")
          .select("id, name, type")
          .eq("is_active", true)
          .order("name"),
      ]);

      setDepartments(depts || []);
      setLoading(false);

      // Auto-select the first conversation if any exist
      if (convos.length > 0) setSelected(convos[0]);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleStartChat = async (departmentId: string) => {
    const result = await getOrCreateConversation(departmentId);
    if (!result.success || !result.conversationId) return;

    const updated = await refreshConversations();
    const conv = updated.find((c) => c.id === result.conversationId);
    if (conv) setSelected(conv);
    setShowNewChat(false);
  };

  // Departments the citizen hasn't started a conversation with yet
  const availableDepartments = departments.filter(
    (d) => !conversations.some((c) => c.departmentId === d.id),
  );

  return (
    // h-[100dvh] on mobile avoids the 100vh address-bar jump; on >=sm we
    // subtract the fixed top navbar (4rem). w-full + overflow-hidden so
    // this never grows wider than its parent shell and pushes layout.
    <div className="flex h-[100dvh] sm:h-[calc(100vh-4rem)] w-full overflow-hidden sm:border sm:border-neutral-200 sm:rounded-xl">
      {/* Left panel: conversation list. On mobile this is hidden once a
          chat is selected, so the chat window takes over the full screen;
          the ChatWindow's back button returns here. */}
      <div
        className={cn(
          "w-full sm:w-80 shrink-0 border-r border-neutral-200 flex-col min-h-0",
          selected ? "hidden sm:flex" : "flex",
        )}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-200 shrink-0">
          <h2 className="font-semibold text-sm">সাহায্য কেন্দ্র</h2>
          <button
            onClick={() => setShowNewChat((s) => !s)}
            className="text-xs text-emerald-600 font-medium shrink-0"
          >
            + নতুন চ্যাট
          </button>
        </div>

        {showNewChat && (
          <div className="border-b border-neutral-200 p-2 max-h-48 overflow-y-auto shrink-0">
            {availableDepartments.length === 0 ? (
              <p className="text-xs text-neutral-400 p-2">
                সব department-এর সাথে চ্যাট শুরু হয়ে গেছে।
              </p>
            ) : (
              availableDepartments.map((d) => (
                <button
                  key={d.id}
                  onClick={() => handleStartChat(d.id)}
                  className="w-full flex items-center gap-2 px-2 py-2 text-sm text-left rounded-lg hover:bg-neutral-100"
                >
                  <Building2 className="w-4 h-4 text-neutral-400 shrink-0" />
                  <span className="truncate">{d.name}</span>
                </button>
              ))
            )}
          </div>
        )}

        <ConversationList
          conversations={conversations}
          selectedId={selected?.id ?? null}
          onSelect={setSelected}
          viewAs="citizen"
          loading={loading}
        />
      </div>

      {/* Right panel: chat window. Full-width takeover on mobile; on
          larger screens the panel is capped at max-w-3xl and centered so
          it doesn't stretch into a huge empty void on wide monitors. */}
      <div
        className={cn(
          "flex-1 min-h-0 min-w-0 justify-center bg-neutral-100",
          selected ? "flex" : "hidden sm:flex",
        )}
      >
        <div className="w-full max-w-3xl h-full min-h-0 flex flex-col">
          {selected && userId ? (
            <ChatWindow
              conversationId={selected.id}
              currentUserId={userId}
              headerTitle={selected.departmentName}
              headerSubtitle="সাধারণত কয়েক ঘণ্টার মধ্যে উত্তর দেয়"
              onBack={() => setSelected(null)}
              onNewChat={() => {
                setSelected(null);
                setShowNewChat(true);
              }}
            />
          ) : (
            <div className="flex-1 flex items-center justify-center text-sm text-neutral-400 text-center px-6">
              একটি চ্যাট নির্বাচন করুন অথবা নতুন চ্যাট শুরু করুন
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
