"use client";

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
  /** "citizen" shows department names as contact names; "staff" shows citizen names */
  viewAs: "citizen" | "staff";
  loading?: boolean;
}

/**
 * Normalizes text for search matching: lowercases, trims, and collapses
 * whitespace. Works fine for both Bangla and English since we're only
 * doing substring matching (no case folding needed for Bangla script).
 */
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
      <div className="p-4 text-sm text-neutral-400 text-center">
        লোড হচ্ছে...
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="p-6 text-sm text-neutral-400 text-center">
        {viewAs === "citizen"
          ? "এখনো কোনো চ্যাট শুরু হয়নি। কোনো department-এ বার্তা পাঠিয়ে শুরু করুন।"
          : "এখনো কোনো নাগরিক বার্তা পাঠায়নি।"}
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full min-h-0">
      {/* Search box — matches Bangla or English, name / type / last message */}
      <div className="px-3 py-2 border-b border-neutral-100 dark:border-neutral-800 shrink-0">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-400 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              viewAs === "citizen"
                ? "খুঁজুন... (Search department)"
                : "খুঁজুন... (Search citizen)"
            }
            className="w-full rounded-lg border border-neutral-200 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900 pl-8 pr-8 py-2 text-sm outline-none focus:ring-2 focus:ring-emerald-500/40 focus:border-emerald-500 placeholder:text-neutral-400"
          />
          {query && (
            <button
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-6 text-sm text-neutral-400 text-center">
          কোনো ফলাফল পাওয়া যায়নি। (No results found)
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto">
          {filtered.map((conv) => {
            const displayName =
              viewAs === "citizen" ? conv.departmentName : conv.citizenName;
            const isSelected = conv.id === selectedId;

            return (
              <button
                key={conv.id}
                onClick={() => onSelect(conv)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 text-left border-b border-neutral-100 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800 active:bg-neutral-100 dark:active:bg-neutral-800 transition-colors",
                  isSelected && "bg-emerald-50 dark:bg-emerald-950",
                )}
              >
                <div className="w-11 h-11 shrink-0 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-semibold">
                  {displayName.charAt(0)}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium text-sm truncate">
                      {displayName}
                    </p>
                    <span className="text-[11px] text-neutral-400 shrink-0">
                      {formatRelativeTime(conv.lastMessageAt)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2 mt-0.5">
                    <p className="text-xs text-neutral-500 truncate">
                      {conv.lastMessagePreview || "কথোপকথন শুরু করুন"}
                    </p>
                    {conv.unreadCount > 0 && (
                      <span className="shrink-0 bg-emerald-600 text-white text-[10px] font-semibold rounded-full min-w-[18px] h-[18px] flex items-center justify-center px-1">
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
