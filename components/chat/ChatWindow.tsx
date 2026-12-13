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

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, Menu, X, Loader2 } from "lucide-react";
import { useChatMessages } from "@/hooks/useChatMessages";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { TypingIndicator } from "@/components/chat/TypingIndicator";
import { ChatInput } from "@/components/chat/ChatInput";

interface ChatWindowProps {
  conversationId: string;
  currentUserId: string;
  headerTitle: string;
  headerSubtitle?: string;
  readOnly?: boolean;
  onBack?: () => void;
  onNewChat?: () => void;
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
  const { messages, loading, isAnyoneTyping, appendOptimisticMessage } =
    useChatMessages(conversationId, currentUserId);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isAnyoneTyping]);

  const handleMenuClick = () => {
    setMenuOpen((prev) => !prev);
    onNewChat?.();
  };

  return (
    <div className="flex flex-col h-full min-h-0 bg-neutral-50 border-x border-neutral-200">
      {/* Header */}
      <div className="flex items-center gap-2 px-3 sm:px-4 py-3 border-b border-neutral-200 bg-white shrink-0">
        {onBack && (
          <button
            onClick={onBack}
            aria-label="Back to chat list"
            className="md:hidden -ml-1 p-1.5 rounded-full hover:bg-neutral-100 text-neutral-600 shrink-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
        )}
        <div className="w-9 h-9 shrink-0 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-semibold text-sm">
          {headerTitle.charAt(0)}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-medium text-sm truncate">{headerTitle}</p>
          {headerSubtitle && (
            <p className="text-xs text-neutral-500 truncate">
              {headerSubtitle}
            </p>
          )}
        </div>
        {onNewChat && (
          <button
            onClick={handleMenuClick}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="md:hidden p-1.5 rounded-full hover:bg-neutral-100 text-neutral-700 shrink-0"
          >
            {menuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 min-h-0 overflow-y-auto px-3 py-3">
        <div className="max-w-2xl mx-auto w-full h-full">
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
      </div>

      {/* Input */}
      {!readOnly && (
        <div className="max-w-2xl mx-auto w-full shrink-0">
          <ChatInput
            conversationId={conversationId}
            onMessageSent={appendOptimisticMessage}
          />
        </div>
      )}
    </div>
  );
}
