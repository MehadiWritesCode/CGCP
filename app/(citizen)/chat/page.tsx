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
    <div className="flex h-[calc(100vh-4rem)] border border-neutral-200 dark:border-neutral-700 rounded-xl overflow-hidden">
      {/* Left panel: conversation list */}
      <div className="w-full sm:w-80 shrink-0 border-r border-neutral-200 dark:border-neutral-700 flex flex-col">
        <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-200 dark:border-neutral-700">
          <h2 className="font-semibold text-sm">সাহায্য কেন্দ্র</h2>
          <button
            onClick={() => setShowNewChat((s) => !s)}
            className="text-xs text-emerald-600 font-medium"
          >
            + নতুন চ্যাট
          </button>
        </div>

        {showNewChat && (
          <div className="border-b border-neutral-200 dark:border-neutral-700 p-2 max-h-48 overflow-y-auto">
            {availableDepartments.length === 0 ? (
              <p className="text-xs text-neutral-400 p-2">
                সব department-এর সাথে চ্যাট শুরু হয়ে গেছে।
              </p>
            ) : (
              availableDepartments.map((d) => (
                <button
                  key={d.id}
                  onClick={() => handleStartChat(d.id)}
                  className="w-full flex items-center gap-2 px-2 py-2 text-sm text-left rounded-lg hover:bg-neutral-100 dark:hover:bg-neutral-800"
                >
                  <Building2 className="w-4 h-4 text-neutral-400" />
                  {d.name}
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

      {/* Right panel: chat window */}
      <div className="flex-1 hidden sm:flex">
        {selected && userId ? (
          <ChatWindow
            conversationId={selected.id}
            currentUserId={userId}
            headerTitle={selected.departmentName}
            headerSubtitle="সাধারণত কয়েক ঘণ্টার মধ্যে উত্তর দেয়"
          />
        ) : (
          <div className="flex-1 flex items-center justify-center text-sm text-neutral-400">
            একটি চ্যাট নির্বাচন করুন অথবা নতুন চ্যাট শুরু করুন
          </div>
        )}
      </div>
    </div>
  );
}
