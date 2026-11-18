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
import {
  getMyConversations,
  getOrCreateConversation,
} from "@/lib/chat/actions";
import {
  ConversationList,
  type ConversationSummary,
} from "@/components/chat/ConversationList";
import { ChatWindow } from "@/components/chat/ChatWindow";
import { Building2, ChevronLeft, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";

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
  const [deptQuery, setDeptQuery] = useState("");
  const supabase = createClient();
  const router = useRouter();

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
    setDeptQuery("");
  };

  // Departments the citizen hasn't started a conversation with yet
  // Departments the citizen hasn't started a conversation with yet
  const availableDepartments = departments.filter(
    (d) => !conversations.some((c) => c.departmentId === d.id),
  );

  // Search within that list — matches name or type (Bangla/English substring)
  const filteredAvailableDepartments = availableDepartments.filter((d) => {
    const q = deptQuery.toLowerCase().trim();
    if (!q) return true;
    return `${d.name} ${d.type}`.toLowerCase().includes(q);
  });

  return (
    // Below md there's no top navbar (Sidebar is desktop-only), but the
    // fixed BottomNav (h-16 = 4rem, plus the iPhone home-indicator inset)
    // sits on top of the viewport and was overlapping this h-[100dvh]
    // panel — hiding the message input and cutting off the bottom of the
    // conversation list/search results. Subtract it explicitly. At >=md,
    // Sidebar/BottomNav swap in (same breakpoint they use) and there's a
    // ~4rem desktop topbar-equivalent margin instead.
    <div className="flex h-[calc(100dvh-4rem-env(safe-area-inset-bottom))] md:h-[calc(100vh-4rem)] w-full overflow-hidden md:border md:border-neutral-200 md:rounded-xl">
      {/* Left panel: conversation list. On mobile this is hidden once a
          chat is selected, so the chat window takes over the full screen;
          the ChatWindow's back button returns here. */}
      <div
        className={cn(
          "w-full md:w-80 shrink-0 border-r border-neutral-200 flex-col min-h-0",
          selected ? "hidden md:flex" : "flex",
        )}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-200 shrink-0">
          <div className="flex items-center gap-1 min-w-0">
            <button
              onClick={() => router.back()}
              aria-label="ফিরে যান"
              className="md:hidden -ml-1.5 p-1.5 rounded-full hover:bg-neutral-100 text-neutral-600 shrink-0"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <h2 className="font-semibold text-sm truncate">সাহায্য কেন্দ্র</h2>
          </div>
          <button
            onClick={() => setShowNewChat((s) => !s)}
            className="text-xs text-emerald-600 font-medium shrink-0"
          >
            + নতুন চ্যাট
          </button>
        </div>

        {showNewChat && (
          <div className="border-b border-neutral-200 shrink-0">
            {availableDepartments.length > 0 && (
              <div className="px-2 pt-2 pb-1">
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />
                  <input
                    type="text"
                    value={deptQuery}
                    onChange={(e) => setDeptQuery(e.target.value)}
                    placeholder="Department খুঁজুন..."
                    className="w-full rounded-lg border border-neutral-200 bg-neutral-50 pl-8 pr-8 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 placeholder:text-neutral-400"
                  />
                  {deptQuery && (
                    <button
                      onClick={() => setDeptQuery("")}
                      aria-label="Clear search"
                      className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            )}

            <div className="p-2 pt-1 max-h-48 overflow-y-auto">
              {availableDepartments.length === 0 ? (
                <p className="text-xs text-neutral-400 p-2">
                  সব department-এর সাথে চ্যাট শুরু হয়ে গেছে।
                </p>
              ) : filteredAvailableDepartments.length === 0 ? (
                <p className="text-xs text-neutral-400 p-2">
                  কোনো ফলাফল পাওয়া যায়নি। (No results found)
                </p>
              ) : (
                filteredAvailableDepartments.map((d) => (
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
          selected ? "flex" : "hidden md:flex",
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
