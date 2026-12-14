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

import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
} from "react";
import { ChevronLeft, Plus, Loader2, MessagesSquare } from "lucide-react";
import { useChatMessages } from "@/hooks/useChatMessages";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { TypingIndicator } from "@/components/chat/TypingIndicator";
import { ChatInput } from "@/components/chat/ChatInput";
import { DepartmentAvatar } from "@/components/chat/DepartmentAvatar";
import { dayKey, formatDayLabel } from "@/components/chat/chatTime";
import { useLocale, useT } from "@/lib/i18n/client";

interface ChatWindowProps {
  conversationId: string;
  currentUserId: string;
  headerTitle: string;
  headerSubtitle?: string;
  /** Department type, used to pick the header icon. Omit to show an initial. */
  headerType?: string | null;
  readOnly?: boolean;
  onBack?: () => void;
  onNewChat?: () => void;
}

// A new sender label is shown again after this much silence
const GROUP_GAP_MS = 5 * 60_000;

function MessagesSkeleton() {
  const rows = [
    "w-48 self-start",
    "w-56 self-end",
    "w-40 self-start",
    "w-52 self-end",
  ];
  return (
    <div className="flex flex-col gap-3 pt-2" aria-hidden="true">
      {rows.map((cls, i) => (
        <div key={i} className={`h-11 animate-pulse rounded-2xl bg-neutral-200/70 ${cls}`} />
      ))}
    </div>
  );
}

export function ChatWindow({
  conversationId,
  currentUserId,
  headerTitle,
  headerSubtitle,
  headerType,
  readOnly = false,
  onBack,
  onNewChat,
}: ChatWindowProps) {
  const t = useT();
  const locale = useLocale();
  const {
    messages,
    loading,
    isAnyoneTyping,
    appendOptimisticMessage,
    hasMore,
    loadingOlder,
    loadOlder,
  } = useChatMessages(conversationId, currentUserId);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const lastIdRef = useRef<string | null>(null);
  const restoreRef = useRef<{ height: number; top: number } | null>(null);

  // New conversation -> the first batch should jump to the bottom instantly
  useEffect(() => {
    lastIdRef.current = null;
  }, [conversationId]);

  // Scroll rules:
  //  - older messages were just prepended -> keep the viewport where it was
  //  - a new last message (first load / sent / received) -> go to the bottom
  //    (instantly on first load, smoothly afterwards)
  useLayoutEffect(() => {
    const el = scrollRef.current;
    if (!el) return;

    if (restoreRef.current) {
      el.scrollTop =
        el.scrollHeight - restoreRef.current.height + restoreRef.current.top;
      restoreRef.current = null;
      return;
    }

    const lastId = messages.at(-1)?.id ?? null;
    if (lastId !== lastIdRef.current) {
      const first = lastIdRef.current === null;
      lastIdRef.current = lastId;
      bottomRef.current?.scrollIntoView({
        behavior: first ? "auto" : "smooth",
      });
    }
  }, [messages]);

  // Typing indicator appearing should also keep the bottom in view
  useEffect(() => {
    if (isAnyoneTyping) {
      bottomRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [isAnyoneTyping]);

  const handleLoadOlder = async () => {
    const el = scrollRef.current;
    if (el) restoreRef.current = { height: el.scrollHeight, top: el.scrollTop };
    const added = await loadOlder();
    if (!added) restoreRef.current = null;
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-neutral-50">
      {/* Header */}
      <div className="flex shrink-0 items-center gap-2.5 border-b border-neutral-200 bg-white px-3 py-2.5 sm:px-4">
        {onBack && (
          <button
            onClick={onBack}
            aria-label={t("chat.back")}
            className="-ml-1 shrink-0 rounded-full p-1.5 text-neutral-600 transition-colors hover:bg-neutral-100 md:hidden"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
        )}

        <DepartmentAvatar
          type={headerType}
          name={headerTitle}
          className="h-10 w-10 text-sm"
        />

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-neutral-900">
            {headerTitle}
          </p>
          {headerSubtitle && (
            <p className="truncate text-xs text-neutral-500">
              {headerSubtitle}
            </p>
          )}
        </div>

        {onNewChat && (
          <button
            onClick={onNewChat}
            aria-label={t("chat.new")}
            title={t("chat.new")}
            className="shrink-0 rounded-full p-2 text-emerald-700 transition-colors hover:bg-emerald-50 md:hidden"
          >
            <Plus className="h-5 w-5" />
          </button>
        )}
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="min-h-0 flex-1 overflow-y-auto px-3 py-3 sm:px-4">
        <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col">
          {loading ? (
            <MessagesSkeleton />
          ) : messages.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center px-6 py-10 text-center">
              <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-emerald-600 shadow-sm ring-1 ring-neutral-200">
                <MessagesSquare className="h-7 w-7" />
              </div>
              <p className="text-sm font-semibold text-neutral-800">
                {t("chat.noMessages")}
              </p>
              <p className="mt-1 max-w-xs text-xs leading-relaxed text-neutral-500">
                {t("chat.noMessagesBody")}
              </p>
            </div>
          ) : (
            <>
              {hasMore && (
                <div className="flex justify-center pb-2">
                  <button
                    type="button"
                    onClick={handleLoadOlder}
                    disabled={loadingOlder}
                    className="flex items-center gap-1.5 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-emerald-700 shadow-sm transition-colors hover:bg-emerald-50 disabled:opacity-60"
                  >
                    {loadingOlder && (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    )}
                    {t("chat.loadOlder")}
                  </button>
                </div>
              )}

              {messages.map((msg, i) => {
                const prev = messages[i - 1];
                const newDay = !prev || dayKey(prev.createdAt) !== dayKey(msg.createdAt);
                const showSender =
                  newDay ||
                  prev.senderId !== msg.senderId ||
                  new Date(msg.createdAt).getTime() -
                    new Date(prev.createdAt).getTime() >
                    GROUP_GAP_MS;

                return (
                  <Fragment key={msg.id}>
                    {newDay && (
                      <div className="my-3 flex justify-center">
                        <span className="rounded-full bg-white px-3 py-1 text-[11px] font-medium text-neutral-500 shadow-sm ring-1 ring-neutral-200">
                          {formatDayLabel(msg.createdAt, locale, t)}
                        </span>
                      </div>
                    )}
                    <MessageBubble
                      message={msg}
                      isOwnMessage={msg.senderId === currentUserId}
                      showSender={showSender}
                    />
                  </Fragment>
                );
              })}
            </>
          )}
          <TypingIndicator visible={isAnyoneTyping} />
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      {!readOnly && (
        <ChatInput
          key={conversationId}
          conversationId={conversationId}
          onMessageSent={appendOptimisticMessage}
        />
      )}
    </div>
  );
}
