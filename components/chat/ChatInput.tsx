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

import { useState, useRef, useCallback, useEffect } from "react";
import { Send, ImagePlus, X, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { sendMessage, setTypingStatus } from "@/lib/chat/actions";
import type { ChatMessage } from "@/hooks/useChatMessages";
import { prepareImageForUpload } from "@/lib/media/compressImage";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

interface ChatInputProps {
  conversationId: string;
  reportId?: string;
  onMessageSent?: (message: ChatMessage) => void;
}

const TYPING_DEBOUNCE_MS = 2000;
const MAX_TEXTAREA_HEIGHT = 120;
const MAX_MESSAGE_LENGTH = 2000;

export function ChatInput({
  conversationId,
  reportId,
  onMessageSent,
}: ChatInputProps) {
  const t = useT();
  const [text, setText] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTypingRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const previewRef = useRef<string | null>(null);
  const supabase = createClient();

  // Grow the textarea with its content, up to a cap
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, MAX_TEXTAREA_HEIGHT)}px`;
  }, [text]);

  // Clean up the typing state and the preview URL when the chat is closed
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
      if (isTypingRef.current) setTypingStatus(conversationId, false);
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, [conversationId]);

  const triggerTyping = useCallback(() => {
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      setTypingStatus(conversationId, true);
    }

    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      isTypingRef.current = false;
      setTypingStatus(conversationId, false);
    }, TYPING_DEBOUNCE_MS);
  }, [conversationId]);

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    if (e.target.value.trim().length > 0) {
      triggerTyping();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
    // On touch devices Enter adds a new line; the send button sends
    if (window.matchMedia("(pointer: coarse)").matches) return;
    e.preventDefault();
    formRef.current?.requestSubmit();
  };

  const clearImage = () => {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = null;
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error(t("chat.notImage"));
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    const url = URL.createObjectURL(file);
    previewRef.current = url;
    setSelectedImage(file);
    setImagePreview(url);
  };

  const uploadImage = async (original: File): Promise<string | null> => {
    // Resize/compress in the browser first (also strips GPS). Phone photos are
    // often 3-8 MB, which is slow and costly on mobile data.
    const file = await prepareImageForUpload(original);
    const ext = file.name.split(".").pop();
    const path = `${conversationId}/${Date.now()}.${ext}`;

    const { error } = await supabase.storage
      .from("chat-media")
      .upload(path, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type || undefined,
      });

    if (error) {
      console.error("[chat] Image upload failed:", error.message);
      return null;
    }

    const { data } = supabase.storage.from("chat-media").getPublicUrl(path);
    return data.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const trimmed = text.trim();
    if ((!trimmed && !selectedImage) || sending) return;

    setSending(true);

    // Stop typing indicator immediately on send
    if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
    isTypingRef.current = false;
    setTypingStatus(conversationId, false);

    try {
      let mediaUrl: string | undefined;
      let mediaType: string | undefined;

      if (selectedImage) {
        const uploadedUrl = await uploadImage(selectedImage);
        if (!uploadedUrl) {
          // Don't send a message without the photo the user attached.
          // Keep the text + image in place so they can simply try again.
          toast.error(t("chat.uploadFailed"));
          return;
        }
        mediaUrl = uploadedUrl;
        mediaType = "image";
      }

      const result = await sendMessage(conversationId, trimmed, {
        mediaUrl,
        mediaType,
        reportId,
      });

      if (result.success) {
        setText("");
        clearImage();
        onMessageSent?.(result.message);
      } else {
        toast.error(t("chat.sendFailed"));
      }
    } finally {
      setSending(false);
      textareaRef.current?.focus();
    }
  };

  const canSend = !sending && (text.trim().length > 0 || !!selectedImage);

  return (
    <div className="shrink-0 border-t border-neutral-200 bg-white px-3 py-3 sm:px-4">
      <div className="mx-auto w-full max-w-3xl">
        {imagePreview && (
          <div className="mb-2">
            <div className="relative inline-block">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={imagePreview}
                alt=""
                className="h-20 w-20 rounded-xl border border-neutral-200 object-cover"
              />
              <button
                type="button"
                onClick={clearImage}
                disabled={sending}
                className="absolute -right-1.5 -top-1.5 rounded-full bg-neutral-900 p-1 text-white shadow transition-colors hover:bg-neutral-700 disabled:opacity-50"
                aria-label={t("chat.removeImage")}
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          </div>
        )}

        <form
          ref={formRef}
          onSubmit={handleSubmit}
          className="flex items-end gap-2"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleImageSelect}
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={sending}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-emerald-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 disabled:cursor-not-allowed disabled:opacity-50"
            title={t("chat.attach")}
            aria-label={t("chat.attach")}
          >
            <ImagePlus className="h-5 w-5" />
          </button>

          <textarea
            ref={textareaRef}
            value={text}
            onChange={handleTextChange}
            onKeyDown={handleKeyDown}
            rows={1}
            maxLength={MAX_MESSAGE_LENGTH}
            enterKeyHint="send"
            placeholder={t("chat.placeholder")}
            aria-label={t("chat.placeholder")}
            disabled={sending}
            className="max-h-[120px] min-h-11 flex-1 resize-none rounded-3xl border border-neutral-200 bg-neutral-50 px-4 py-[0.65rem] text-sm leading-normal text-neutral-900 outline-none transition-all placeholder:text-neutral-400 focus:border-emerald-500 focus:bg-white focus:ring-2 focus:ring-emerald-500/20 disabled:cursor-not-allowed disabled:opacity-60"
          />

          <button
            type="submit"
            disabled={!canSend}
            aria-label={t("chat.send")}
            title={t("chat.send")}
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white shadow-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2",
              canSend
                ? "bg-emerald-600 hover:bg-emerald-700 active:scale-95"
                : "cursor-not-allowed bg-neutral-200",
            )}
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
