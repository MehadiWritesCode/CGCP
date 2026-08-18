"use client";

import Image from "next/image";
import { Check, CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ChatMessage } from "@/hooks/useChatMessages";

interface MessageBubbleProps {
  message: ChatMessage;
  isOwnMessage: boolean;
}

export function MessageBubble({ message, isOwnMessage }: MessageBubbleProps) {
  const time = new Date(message.createdAt).toLocaleTimeString("bn-BD", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className={cn(
        "flex w-full mb-2",
        isOwnMessage ? "justify-end" : "justify-start",
      )}
    >
      <div
        className={cn(
          "max-w-[75%] rounded-2xl px-3 py-2 shadow-sm",
          isOwnMessage
            ? "bg-emerald-600 text-white rounded-br-sm"
            : "bg-white dark:bg-neutral-800 text-neutral-900 dark:text-neutral-100 rounded-bl-sm border border-neutral-200 dark:border-neutral-700",
        )}
      >
        {!isOwnMessage && (
          <p className="text-xs font-semibold mb-0.5 opacity-70">
            {message.senderName}
          </p>
        )}

        {message.mediaUrl && message.mediaType === "image" && (
          <div className="mb-1 overflow-hidden rounded-lg">
            <Image
              src={message.mediaUrl}
              alt="Shared image"
              width={280}
              height={200}
              className="object-cover w-full h-auto"
            />
          </div>
        )}

        {message.content && (
          <p className="text-sm whitespace-pre-wrap break-words">
            {message.content}
          </p>
        )}

        <div
          className={cn(
            "flex items-center gap-1 mt-1 justify-end",
            isOwnMessage ? "text-emerald-100" : "text-neutral-400",
          )}
        >
          <span className="text-[10px]">{time}</span>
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
