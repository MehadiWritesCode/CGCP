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

import { useState, useRef, useCallback } from "react";
import { Send, Paperclip, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { toast } from "sonner";
import { sendMessage, setTypingStatus } from "@/lib/chat/actions";
import type { ChatMessage } from "@/hooks/useChatMessages";
import { prepareImageForUpload } from "@/lib/media/compressImage";

interface ChatInputProps {
  conversationId: string;
  reportId?: string;
  onMessageSent?: (message: ChatMessage) => void;
}

const TYPING_DEBOUNCE_MS = 2000;

export function ChatInput({
  conversationId,
  reportId,
  onMessageSent,
}: ChatInputProps) {
  const [text, setText] = useState("");
  const [selectedImage, setSelectedImage] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isTypingRef = useRef(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const supabase = createClient();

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

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setText(e.target.value);
    if (e.target.value.trim().length > 0) {
      triggerTyping();
    }
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const clearImage = () => {
    setSelectedImage(null);
    setImagePreview(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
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
          toast.error("ছবি আপলোড করা যায়নি। আবার চেষ্টা করুন।");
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
        toast.error("বার্তা পাঠানো যায়নি। আবার চেষ্টা করুন।");
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="sticky bottom-0 z-20 border-t border-slate-200 bg-white p-3 sm:p-4">
      {imagePreview && (
        <div className="mx-auto mb-2 max-w-4xl">
          <div className="relative inline-block">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imagePreview}
              alt="Selected"
              className="h-20 w-20 rounded-lg border border-slate-200 object-cover"
            />
            <button
              type="button"
              onClick={clearImage}
              className="absolute -right-1.5 -top-1.5 rounded-full bg-slate-900 p-0.5 text-white"
              aria-label="ছবি সরান"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="mx-auto flex max-w-4xl items-center gap-2"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageSelect}
        />

        {/* Attachment */}
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={sending}
          className="rounded-full p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          title="Attach file"
        >
          <Paperclip className="h-5 w-5" />
        </button>

        {/* Input */}
        <input
          type="text"
          value={text}
          onChange={handleTextChange}
          placeholder="একটি বার্তা লিখুন..."
          disabled={sending}
          className="flex-1 rounded-full border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 transition-all focus:border-slate-300 focus:bg-white focus:ring-2 focus:ring-slate-200 disabled:cursor-not-allowed disabled:opacity-60"
        />

        {/* Send */}
        <Button
          type="submit"
          size="icon"
          disabled={sending || (!text.trim() && !selectedImage)}
          className="shrink-0 rounded-full bg-slate-900 text-white transition-transform hover:bg-slate-800 active:scale-95 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {sending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Send className="h-4 w-4" />
          )}
        </Button>
      </form>
    </div>
  );
}
