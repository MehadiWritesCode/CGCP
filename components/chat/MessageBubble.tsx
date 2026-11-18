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

import { useState } from "react";
import Image from "next/image";
import { Check, CheckCheck, ImageOff } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/hooks/useChatMessages";

interface MessageBubbleProps {
  message: ChatMessage;
  isOwnMessage: boolean;
  /** Whether to show the sender name + spacing above this bubble. Pass
   * false for consecutive messages from the same sender to group them. */
  showSender?: boolean;
}

export function MessageBubble({
  message,
  isOwnMessage,
  showSender = true,
}: MessageBubbleProps) {
  const [imageError, setImageError] = useState(false);
  const time = new Date(message.createdAt).toLocaleTimeString("bn-BD", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className={cn(
        "flex w-full",
        isOwnMessage ? "justify-end" : "justify-start",
        showSender ? "mt-3" : "mt-0.5",
      )}
    >
      <div
        className={cn(
          "min-w-0 max-w-[85%] sm:max-w-[75%] rounded-2xl px-3.5 py-2.5 shadow-sm",
          isOwnMessage
            ? "bg-emerald-600 text-white rounded-br-md"
            : "bg-white text-neutral-900 rounded-bl-md border border-neutral-200",
        )}
      >
        {!isOwnMessage && showSender && (
          <p className="text-xs font-semibold mb-1 text-emerald-700">
            {message.senderName}
          </p>
        )}

        {message.mediaUrl && message.mediaType === "image" && (
          <div className="mb-1.5 overflow-hidden rounded-lg bg-black/5">
            {imageError ? (
              <div className="flex items-center justify-center gap-2 h-32 w-full min-w-[200px] text-xs text-neutral-400">
                <ImageOff className="w-4 h-4" />
                ছবি লোড করা যায়নি
              </div>
            ) : (
              <Image
                src={message.mediaUrl}
                alt="Shared image"
                width={320}
                height={220}
                className="object-cover w-full h-auto max-h-72"
                onError={() => setImageError(true)}
              />
            )}
          </div>
        )}

        {message.content && (
          <p className="text-[0.9rem] leading-relaxed whitespace-pre-wrap break-words [overflow-wrap:anywhere]">
            {message.content}
          </p>
        )}

        <div
          className={cn(
            "flex items-center gap-1 mt-1 justify-end select-none",
            isOwnMessage ? "text-emerald-100/80" : "text-neutral-400",
          )}
        >
          <span className="text-[10px] tabular-nums">{time}</span>
          {isOwnMessage &&
            (message.isRead ? (
              <CheckCheck className="w-3.5 h-3.5" />
            ) : (
              <Check className="w-3.5 h-3.5" />
            ))}
        </div>
      </div>
    </div>
  );
}
