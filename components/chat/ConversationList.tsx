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
import { Search, X } from "lucide-react";
import { cn } from "@/lib/utils";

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
}

function normalize(text: string): string {
  return text.toLowerCase().trim().replace(/\s+/g, " ");
}

function formatRelativeTime(iso: string | null): string {
  if (!iso) return "";

  const date = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);

  if (diffMin < 1) return "এখনই";
  if (diffMin < 60) return `${diffMin} মিনিট আগে`;

  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr} ঘণ্টা আগে`;

  const diffDay = Math.floor(diffHr / 24);
  return `${diffDay} দিন আগে`;
}

export function ConversationList({
  conversations,
  selectedId,
  onSelect,
  viewAs,
  loading = false,
}: ConversationListProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = normalize(query);

    if (!q) return conversations;

    return conversations.filter((conv) => {
      const name =
        viewAs === "citizen" ? conv.departmentName : conv.citizenName;

      const haystack = normalize(
        `${name} ${conv.departmentType} ${conv.lastMessagePreview ?? ""}`,
      );

      return haystack.includes(q);
    });
  }, [conversations, query, viewAs]);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-6 text-sm text-neutral-400">
        লোড হচ্ছে...
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="p-6 text-center text-sm text-neutral-400">
        {viewAs === "citizen"
          ? "এখনো কোনো চ্যাট শুরু হয়নি। কোনো department-এ বার্তা পাঠিয়ে শুরু করুন।"
          : "এখনো কোনো নাগরিক বার্তা পাঠায়নি।"}
      </div>
    );
  }

  return (
    <div className="flex h-full min-h-0 flex-col bg-white">
      {/* Search */}
      <div className="shrink-0 border-b border-neutral-200 bg-white px-3 py-2">
        <div className="relative">
          <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />

          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              viewAs === "citizen"
                ? "খুঁজুন... (Search department)"
                : "খুঁজুন... (Search citizen)"
            }
            className="w-full rounded-lg border border-neutral-200 bg-neutral-50 py-2 pl-8 pr-8 text-sm text-neutral-900 outline-none transition-all placeholder:text-neutral-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20"
          />

          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-600"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* No results */}
      {filtered.length === 0 ? (
        <div className="p-6 text-center text-sm text-neutral-400">
          কোনো ফলাফল পাওয়া যায়নি। (No results found)
        </div>
      ) : (
        /* Conversation list */
        <div className="flex-1 overflow-y-auto bg-white">
          {filtered.map((conv) => {
            const displayName =
              viewAs === "citizen" ? conv.departmentName : conv.citizenName;

            const isSelected = conv.id === selectedId;

            return (
              <button
                key={conv.id}
                type="button"
                onClick={() => onSelect(conv)}
                className={cn(
                  "flex w-full items-center gap-3 border-b border-neutral-100 px-4 py-3 text-left transition-colors hover:bg-neutral-50 active:bg-neutral-100",
                  isSelected && "bg-emerald-50 hover:bg-emerald-50",
                )}
              >
                {/* Avatar */}
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-100 font-semibold text-emerald-700">
                  {displayName.charAt(0)}
                </div>

                {/* Content */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p
                      className={cn(
                        "truncate text-sm font-medium",
                        isSelected ? "text-emerald-900" : "text-neutral-900",
                      )}
                    >
                      {displayName}
                    </p>

                    <span className="shrink-0 text-[11px] text-neutral-400">
                      {formatRelativeTime(conv.lastMessageAt)}
                    </span>
                  </div>

                  <div className="mt-0.5 flex items-center justify-between gap-2">
                    <p className="truncate text-xs text-neutral-500">
                      {conv.lastMessagePreview || "কথোপকথন শুরু করুন"}
                    </p>

                    {conv.unreadCount > 0 && (
                      <span className="flex h-[18px] min-w-[18px] shrink-0 items-center justify-center rounded-full bg-emerald-600 px-1 text-[10px] font-semibold text-white">
                        {conv.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
