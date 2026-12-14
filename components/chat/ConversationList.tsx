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

import { useMemo, useState } from "react";
import { MessagesSquare, Plus, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { useLocale, useT } from "@/lib/i18n/client";
import { localizeDigits } from "@/lib/i18n/translate";
import { formatListTime } from "./chatTime";
import { DepartmentAvatar, departmentTypeLabel } from "./DepartmentAvatar";

export interface ConversationSummary {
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

interface ConversationListProps {
  conversations: ConversationSummary[];
  selectedId: string | null;
  onSelect: (conversation: ConversationSummary) => void;
  viewAs: "citizen" | "staff";
  loading?: boolean;
  /** Shows a "start a new chat" button in the empty state (citizen side). */
  onNewChat?: () => void;
}

const SEARCH_MIN_CONVERSATIONS = 4;

function normalize(text: string): string {
  return text.toLowerCase().trim().replace(/\s+/g, " ");
}

function ListSkeleton() {
  return (
    <div className="flex-1 overflow-hidden" aria-hidden="true">
      {Array.from({ length: 6 }).map((_, i) => (
        <div key={i} className="flex animate-pulse items-center gap-3 px-4 py-3">
          <div className="h-11 w-11 shrink-0 rounded-full bg-neutral-100" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-2/3 rounded bg-neutral-100" />
            <div className="h-3 w-1/2 rounded bg-neutral-100" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ConversationList({
  conversations,
  selectedId,
  onSelect,
  viewAs,
  loading = false,
  onNewChat,
}: ConversationListProps) {
  const t = useT();
  const locale = useLocale();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = normalize(query);
    if (!q) return conversations;

    return conversations.filter((conv) => {
      const name =
        viewAs === "citizen" ? conv.departmentName : conv.citizenName;
      const haystack = normalize(
        `${name} ${departmentTypeLabel(t, conv.departmentType)} ${conv.lastMessagePreview ?? ""}`,
      );
      return haystack.includes(q);
    });
  }, [conversations, query, viewAs, t]);

  if (loading) return <ListSkeleton />;

  if (conversations.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
        <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
          <MessagesSquare className="h-7 w-7" />
        </div>
        {viewAs === "citizen" ? (
          <>
            <p className="text-sm font-semibold text-neutral-800">
              {t("chat.emptyListTitle")}
            </p>
            <p className="mt-1 max-w-[16rem] text-xs leading-relaxed text-neutral-500">
              {t("chat.emptyListBody")}
            </p>
            {onNewChat && (
              <button
                type="button"
                onClick={onNewChat}
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
              >
                <Plus className="h-3.5 w-3.5" />
                {t("chat.startNew")}
              </button>
            )}
          </>
        ) : (
          <p className="max-w-[16rem] text-sm text-neutral-500">
            {t("chat.emptyStaff")}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-white">
      {conversations.length >= SEARCH_MIN_CONVERSATIONS && (
        <div className="shrink-0 px-3 pb-2 pt-1">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                viewAs === "citizen"
                  ? t("chat.searchChats")
                  : t("chat.searchCitizens")
              }
              aria-label={
                viewAs === "citizen"
                  ? t("chat.searchChats")
                  : t("chat.searchCitizens")
              }
              className="w-full rounded-full border border-neutral-200 bg-neutral-50 py-2 pl-9 pr-9 text-sm text-neutral-900 outline-none transition-all placeholder:text-neutral-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label={t("chat.clear")}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="p-6 text-center text-sm text-neutral-400">
          {t("chat.noResults")}
        </div>
      ) : (
        <ul className="flex-1 overflow-y-auto">
          {filtered.map((conv) => {
            const displayName =
              viewAs === "citizen" ? conv.departmentName : conv.citizenName;
            const isSelected = conv.id === selectedId;
            const hasUnread = conv.unreadCount > 0;

            return (
              <li key={conv.id}>
                <button
                  type="button"
                  onClick={() => onSelect(conv)}
                  aria-current={isSelected ? "true" : undefined}
                  className={cn(
                    "relative flex w-full items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-neutral-50 active:bg-neutral-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-emerald-500",
                    isSelected && "bg-emerald-50 hover:bg-emerald-50",
                  )}
                >
                  {isSelected && (
                    <span className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-emerald-600" />
                  )}

                  <DepartmentAvatar
                    type={viewAs === "citizen" ? conv.departmentType : null}
                    name={displayName}
                  />

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p
                        className={cn(
                          "truncate text-sm",
                          hasUnread ? "font-semibold" : "font-medium",
                          isSelected ? "text-emerald-900" : "text-neutral-900",
                        )}
                      >
                        {displayName}
                      </p>
                      <span
                        className={cn(
                          "shrink-0 text-[11px]",
                          hasUnread
                            ? "font-medium text-emerald-700"
                            : "text-neutral-400",
                        )}
                      >
                        {formatListTime(conv.lastMessageAt, locale, t)}
                      </span>
                    </div>

                    <div className="mt-0.5 flex items-center justify-between gap-2">
                      <p
                        className={cn(
                          "truncate text-xs",
                          hasUnread
                            ? "font-medium text-neutral-700"
                            : "text-neutral-500",
                        )}
                      >
                        {conv.lastMessagePreview || t("chat.noPreview")}
                      </p>

                      {hasUnread && (
                        <span className="flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full bg-emerald-600 px-1.5 text-[10px] font-semibold text-white">
                          {conv.unreadCount > 99
                            ? localizeDigits("99", locale) + "+"
                            : localizeDigits(conv.unreadCount, locale)}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
