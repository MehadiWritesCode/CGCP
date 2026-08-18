"use client";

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
    <div className="flex flex-col overflow-y-auto">
      {conversations.map((conv) => {
        const displayName =
          viewAs === "citizen" ? conv.departmentName : conv.citizenName;
        const isSelected = conv.id === selectedId;

        return (
          <button
            key={conv.id}
            onClick={() => onSelect(conv)}
            className={cn(
              "flex items-center gap-3 px-4 py-3 text-left border-b border-neutral-100 dark:border-neutral-800 hover:bg-neutral-100 dark:hover:bg-neutral-800 transition-colors",
              isSelected && "bg-emerald-50 dark:bg-emerald-950",
            )}
          >
            <div className="w-11 h-11 shrink-0 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-semibold">
              {displayName.charAt(0)}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium text-sm truncate">{displayName}</p>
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
  );
}
