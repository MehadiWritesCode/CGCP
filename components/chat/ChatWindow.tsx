"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, MessageSquarePlus, MessagesSquare } from "lucide-react";
import { useChatMessages } from "@/hooks/useChatMessages";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { TypingIndicator } from "@/components/chat/TypingIndicator";
import ChatInput from "./ChatInput";

interface ChatWindowProps {
  conversationId: string;
  currentUserId: string;
  headerTitle: string;
  headerSubtitle?: string;
  readOnly?: boolean;
  onBack?: () => void;
  onNewChat?: () => void;
}

/** Groups consecutive same-sender messages so we only show the sender
 * label + avatar once per run, like every real chat product does. */
function isNewGroup(messages: { senderId: string }[], index: number): boolean {
  if (index === 0) return true;
  return messages[index - 1].senderId !== messages[index].senderId;
}

function ChatSkeleton() {
  return (
    <div className="flex flex-col gap-3 px-1 py-2">
      {[0, 1, 2, 3].map((i) => (
        <div
          key={i}
          className={`flex ${i % 2 ? "justify-end" : "justify-start"}`}
        >
          <div
            className="h-9 rounded-2xl bg-neutral-200/70 animate-pulse"
            style={{ width: `${120 + ((i * 47) % 100)}px` }}
          />
        </div>
      ))}
    </div>
  );
}

export function ChatWindow({
  conversationId,
  currentUserId,
  headerTitle,
  headerSubtitle,
  readOnly = false,
  onBack,
  onNewChat,
}: ChatWindowProps) {
  const { messages, loading, isAnyoneTyping } = useChatMessages(
    conversationId,
    currentUserId,
  );
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: hasScrolled ? "smooth" : "auto",
    });
    setHasScrolled(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [messages.length, isAnyoneTyping]);

  return (
    <div className="flex flex-col h-full min-h-0 bg-neutral-50">
      {/* Header */}
      <div className="flex items-center gap-3 px-3 sm:px-5 py-2.5 sm:py-3.5 border-b border-neutral-200 bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/80 shrink-0 z-10">
        {onBack && (
          <button
            onClick={onBack}
            aria-label="তালিকায় ফিরে যান"
            className="sm:hidden -ml-1.5 p-2 -m-2 rounded-full hover:bg-neutral-100 active:bg-neutral-200 text-neutral-600 shrink-0 transition-colors"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}

        <div className="relative w-10 h-10 shrink-0 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-semibold text-sm ring-1 ring-emerald-200/60">
          {headerTitle.charAt(0)}
        </div>

        <div className="min-w-0 flex-1">
          <p className="font-semibold text-[0.925rem] leading-tight text-neutral-900 truncate">
            {headerTitle}
          </p>
          {headerSubtitle && (
            <p className="text-xs text-neutral-500 truncate leading-tight mt-0.5">
              {headerSubtitle}
            </p>
          )}
        </div>

        {onNewChat && (
          <button
            onClick={onNewChat}
            aria-label="নতুন চ্যাট শুরু করুন"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 active:bg-emerald-200/70 transition-colors shrink-0"
          >
            <MessageSquarePlus className="w-3.5 h-3.5" />
            নতুন চ্যাট
          </button>
        )}
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-3 sm:px-4 py-3 [scrollbar-gutter:stable]"
      >
        <div className="max-w-2xl mx-auto w-full min-h-full flex flex-col justify-end">
          {loading ? (
            <ChatSkeleton />
          ) : messages.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-3 text-center px-6 py-10">
              <div className="w-14 h-14 rounded-full bg-emerald-50 flex items-center justify-center">
                <MessagesSquare className="w-6 h-6 text-emerald-500" />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-medium text-neutral-700">
                  এখনো কোনো বার্তা নেই
                </p>
                <p className="text-xs text-neutral-400 max-w-[220px]">
                  নিচে বার্তা লিখে কথোপকথন শুরু করুন
                </p>
              </div>
            </div>
          ) : (
            <div className="flex flex-col">
              {messages.map((msg, i) => (
                <MessageBubble
                  key={msg.id}
                  message={msg}
                  isOwnMessage={msg.senderId === currentUserId}
                  showSender={isNewGroup(messages, i)}
                />
              ))}
            </div>
          )}
          <TypingIndicator visible={isAnyoneTyping} />
          <div ref={bottomRef} />
        </div>
      </div>

      {/* Input */}
      {!readOnly && (
        <div className="max-w-2xl mx-auto w-full shrink-0 pb-[env(safe-area-inset-bottom)]">
          <ChatInput conversationId={conversationId} />
        </div>
      )}
    </div>
  );
}
