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
import { useLocale, useT } from "@/lib/i18n/client";
import { formatBubbleTime } from "./chatTime";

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
  const t = useT();
  const locale = useLocale();
  const [imageError, setImageError] = useState(false);
  const time = formatBubbleTime(message.createdAt, locale);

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
          "min-w-0 max-w-[85%] sm:max-w-[75%] rounded-2xl px-3.5 py-2 shadow-sm",
          isOwnMessage
            ? "bg-emerald-600 text-white rounded-br-md"
            : "bg-white text-neutral-900 rounded-bl-md border border-neutral-200",
          !showSender && (isOwnMessage ? "rounded-tr-md" : "rounded-tl-md"),
        )}
      >
        {!isOwnMessage && showSender && (
          <p className="mb-0.5 text-xs font-semibold text-emerald-700">
            {message.senderName}
          </p>
        )}

        {message.mediaUrl && message.mediaType === "image" && (
          <div className="mb-1.5 mt-0.5 overflow-hidden rounded-xl bg-black/5">
            {imageError ? (
              <div className="flex h-32 w-full min-w-[200px] items-center justify-center gap-2 text-xs text-neutral-400">
                <ImageOff className="h-4 w-4" />
                {t("chat.imageFailed")}
              </div>
            ) : (
              <a
                href={message.mediaUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={t("chat.openImage")}
                className="block"
              >
                <Image
                  src={message.mediaUrl}
                  alt={t("chat.imageAlt")}
                  width={320}
                  height={220}
                  className="h-auto max-h-72 w-full object-cover"
                  onError={() => setImageError(true)}
                />
              </a>
            )}
          </div>
        )}

        {message.content && (
          <p className="whitespace-pre-wrap break-words text-[0.92rem] leading-relaxed [overflow-wrap:anywhere]">
            {message.content}
          </p>
        )}

        <div
          className={cn(
            "mt-0.5 flex select-none items-center justify-end gap-1",
            isOwnMessage ? "text-emerald-100/80" : "text-neutral-400",
          )}
        >
          <span className="text-[10px] tabular-nums">{time}</span>
          {isOwnMessage &&
            (message.isRead ? (
              <CheckCheck
                className="h-3.5 w-3.5"
                aria-label={t("chat.read")}
                role="img"
              />
            ) : (
              <Check
                className="h-3.5 w-3.5"
                aria-label={t("chat.sent")}
                role="img"
              />
            ))}
        </div>
      </div>
    </div>
  );
}
