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

import { useEffect, useState, useCallback, useMemo } from "react";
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
import {
  DepartmentAvatar,
  departmentTypeLabel,
} from "@/components/chat/DepartmentAvatar";
import LanguageToggle from "@/components/layout/LanguageToggle";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Loader2,
  MessagesSquare,
  Plus,
  Search,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { useT } from "@/lib/i18n/client";

interface DepartmentOption {
  id: string;
  name: string;
  type: string;
}

type PanelView = "chats" | "new";

export default function CitizenChatPage() {
  const t = useT();
  const [userId, setUserId] = useState<string | null>(null);
  const [conversations, setConversations] = useState<ConversationSummary[]>([]);
  const [departments, setDepartments] = useState<DepartmentOption[]>([]);
  const [selected, setSelected] = useState<ConversationSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState<PanelView>("chats");
  const [deptQuery, setDeptQuery] = useState("");
  const [startingId, setStartingId] = useState<string | null>(null);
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

      // Auto-select the first conversation on wide screens only. On mobile the
      // chat takes over the whole screen, so the list should show first.
      if (convos.length > 0 && window.matchMedia("(min-width: 768px)").matches) {
        setSelected(convos[0]);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openNewChat = () => {
    setSelected(null);
    setDeptQuery("");
    setView("new");
  };

  const closeNewChat = () => {
    setDeptQuery("");
    setView("chats");
  };

  const handleStartChat = async (departmentId: string) => {
    if (startingId) return;
    setStartingId(departmentId);

    try {
      const result = await getOrCreateConversation(departmentId);
      if (!result.success || !result.conversationId) {
        toast.error(t("chat.startFailed"));
        return;
      }

      const updated = await refreshConversations();
      const conv = updated.find((c) => c.id === result.conversationId);
      if (conv) setSelected(conv);
      closeNewChat();
    } catch {
      toast.error(t("chat.startFailed"));
    } finally {
      setStartingId(null);
    }
  };

  // Departments the citizen hasn't started a conversation with yet
  const availableDepartments = useMemo(
    () =>
      departments.filter(
        (d) => !conversations.some((c) => c.departmentId === d.id),
      ),
    [departments, conversations],
  );

  // Search matches the name or the (localized) department type
  const filteredDepartments = useMemo(() => {
    const q = deptQuery.toLowerCase().trim();
    if (!q) return availableDepartments;
    return availableDepartments.filter((d) =>
      `${d.name} ${departmentTypeLabel(t, d.type)}`.toLowerCase().includes(q),
    );
  }, [availableDepartments, deptQuery, t]);

  return (
    // Below md there's no top navbar (Sidebar is desktop-only), but the
    // fixed BottomNav (h-16 = 4rem, plus the iPhone home-indicator inset)
    // sits on top of the viewport and was overlapping this h-[100dvh]
    // panel — hiding the message input and cutting off the bottom of the
    // conversation list/search results. Subtract it explicitly. At >=md,
    // Sidebar/BottomNav swap in (same breakpoint they use) and there's a
    // ~4rem desktop topbar-equivalent margin instead.
    <div className="flex h-[calc(100dvh-4rem-env(safe-area-inset-bottom))] w-full overflow-hidden bg-white md:h-[calc(100vh-4rem)] md:rounded-2xl md:border md:border-neutral-200 md:shadow-sm">
      {/* Left panel. On mobile it is hidden once a chat is selected, so the
          chat window takes over the full screen; the ChatWindow's back
          button returns here. */}
      <div
        className={cn(
          "min-h-0 w-full shrink-0 flex-col border-r border-neutral-200 bg-white md:w-80 lg:w-96",
          selected ? "hidden md:flex" : "flex",
        )}
      >
        {view === "chats" ? (
          <>
            <div className="shrink-0 px-4 pb-3 pt-4">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-1">
                  <button
                    onClick={() => router.back()}
                    aria-label={t("chat.back")}
                    className="-ml-1.5 shrink-0 rounded-full p-1.5 text-neutral-600 transition-colors hover:bg-neutral-100 md:hidden"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <div className="min-w-0">
                    <h2 className="truncate text-base font-semibold text-neutral-900">
                      {t("chat.title")}
                    </h2>
                    <p className="truncate text-xs text-neutral-500">
                      {t("chat.subtitle")}
                    </p>
                  </div>
                </div>
                <LanguageToggle />
              </div>

              <button
                onClick={openNewChat}
                className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
              >
                <Plus className="h-4 w-4" />
                {t("chat.new")}
              </button>
            </div>

            <ConversationList
              conversations={conversations}
              selectedId={selected?.id ?? null}
              onSelect={setSelected}
              viewAs="citizen"
              loading={loading}
              onNewChat={openNewChat}
            />
          </>
        ) : (
          <>
            <div className="shrink-0 border-b border-neutral-100 px-4 pb-3 pt-4">
              <div className="flex items-center gap-2">
                <button
                  onClick={closeNewChat}
                  aria-label={t("chat.back")}
                  className="-ml-1.5 shrink-0 rounded-full p-1.5 text-neutral-600 transition-colors hover:bg-neutral-100"
                >
                  <ArrowLeft className="h-5 w-5" />
                </button>
                <div className="min-w-0">
                  <h2 className="truncate text-base font-semibold text-neutral-900">
                    {t("chat.newTitle")}
                  </h2>
                  <p className="truncate text-xs text-neutral-500">
                    {t("chat.pickDept")}
                  </p>
                </div>
              </div>

              {availableDepartments.length > 0 && (
                <div className="relative mt-3">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                  <input
                    type="text"
                    value={deptQuery}
                    onChange={(e) => setDeptQuery(e.target.value)}
                    placeholder={t("chat.searchDept")}
                    aria-label={t("chat.searchDept")}
                    autoFocus
                    className="w-full rounded-full border border-neutral-200 bg-neutral-50 py-2 pl-9 pr-9 text-sm text-neutral-900 outline-none transition-all placeholder:text-neutral-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20"
                  />
                  {deptQuery && (
                    <button
                      onClick={() => setDeptQuery("")}
                      aria-label={t("chat.clear")}
                      className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  )}
                </div>
              )}
            </div>

            <div className="min-h-0 flex-1 overflow-y-auto">
              {availableDepartments.length === 0 ? (
                <p className="p-6 text-center text-sm text-neutral-500">
                  {t("chat.allStarted")}
                </p>
              ) : filteredDepartments.length === 0 ? (
                <p className="p-6 text-center text-sm text-neutral-400">
                  {t("chat.noResults")}
                </p>
              ) : (
                <ul>
                  {filteredDepartments.map((d) => {
                    const starting = startingId === d.id;
                    return (
                      <li key={d.id}>
                        <button
                          onClick={() => handleStartChat(d.id)}
                          disabled={!!startingId}
                          className="flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-neutral-50 active:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500 disabled:opacity-60"
                        >
                          <DepartmentAvatar type={d.type} name={d.name} />
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-neutral-900">
                              {d.name}
                            </p>
                            <p className="truncate text-xs text-neutral-500">
                              {departmentTypeLabel(t, d.type)}
                            </p>
                          </div>
                          {starting ? (
                            <Loader2 className="h-4 w-4 shrink-0 animate-spin text-emerald-600" />
                          ) : (
                            <ChevronRight className="h-4 w-4 shrink-0 text-neutral-300" />
                          )}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </>
        )}
      </div>

      {/* Right panel: the chat. Full-screen takeover on mobile. */}
      <div
        className={cn(
          "min-h-0 min-w-0 flex-1 bg-neutral-50",
          selected ? "flex flex-col" : "hidden md:flex md:flex-col",
        )}
      >
        {selected && userId ? (
          <ChatWindow
            key={selected.id}
            conversationId={selected.id}
            currentUserId={userId}
            headerTitle={selected.departmentName}
            headerSubtitle={t("chat.replyTime")}
            headerType={selected.departmentType}
            onBack={() => setSelected(null)}
            onNewChat={openNewChat}
          />
        ) : (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-white text-emerald-600 shadow-sm ring-1 ring-neutral-200">
              <MessagesSquare className="h-8 w-8" />
            </div>
            <p className="text-base font-semibold text-neutral-800">
              {t("chat.selectPrompt")}
            </p>
            <p className="mt-1 max-w-xs text-sm leading-relaxed text-neutral-500">
              {t("chat.selectBody")}
            </p>
            <button
              onClick={openNewChat}
              className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
            >
              <Plus className="h-4 w-4" />
              {t("chat.startNew")}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
