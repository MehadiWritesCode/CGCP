"use client";

import { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import { useChatMessages } from "@/hooks/useChatMessages";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { TypingIndicator } from "@/components/chat/TypingIndicator";
import { ChatInput } from "@/components/chat/ChatInput";

interface ChatWindowProps {
  conversationId: string;
  currentUserId: string;
  headerTitle: string;
  headerSubtitle?: string;
  /** Set true for admin monitor mode — hides the input, read-only view */
  readOnly?: boolean;
}

export function ChatWindow({
  conversationId,
  currentUserId,
  headerTitle,
  headerSubtitle,
  readOnly = false,
}: ChatWindowProps) {
  const { messages, loading, isAnyoneTyping } = useChatMessages(
    conversationId,
    currentUserId,
  );
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isAnyoneTyping]);

  return (
    <div className="flex flex-col h-full bg-neutral-50 dark:bg-neutral-900">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3 border-b border-neutral-200 dark:border-neutral-700 bg-white dark:bg-neutral-950">
        <div className="w-9 h-9 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-semibold text-sm">
          {headerTitle.charAt(0)}
        </div>
        <div>
          <p className="font-medium text-sm">{headerTitle}</p>
          {headerSubtitle && (
            <p className="text-xs text-neutral-500">{headerSubtitle}</p>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-3 py-3">
        {loading ? (
          <div className="flex items-center justify-center h-full">
            <Loader2 className="w-5 h-5 animate-spin text-neutral-400" />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex items-center justify-center h-full text-sm text-neutral-400">
            এখনো কোনো বার্তা নেই। কথোপকথন শুরু করুন।
          </div>
        ) : (
          messages.map((msg) => (
            <MessageBubble
              key={msg.id}
              message={msg}
              isOwnMessage={msg.senderId === currentUserId}
            />
          ))
        )}
        <TypingIndicator visible={isAnyoneTyping} />
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      {!readOnly && <ChatInput conversationId={conversationId} />}
    </div>
  );
}
