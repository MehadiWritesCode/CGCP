"use client";

import { useState, useRef, useCallback } from "react";
import { Send, ImagePlus, X, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { sendMessage, setTypingStatus } from "@/lib/chat/actions";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface ChatInputProps {
  conversationId: string;
  reportId?: string;
  onMessageSent?: () => void;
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

  const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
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

  const uploadImage = async (file: File): Promise<string | null> => {
    const ext = file.name.split(".").pop();
    const path = `${conversationId}/${Date.now()}.${ext}`;

    const { error } = await supabase.storage
      .from("chat-media")
      .upload(path, file, { cacheControl: "3600", upsert: false });

    if (error) {
      console.error("[chat] Image upload failed:", error.message);
      return null;
    }

    const { data } = supabase.storage.from("chat-media").getPublicUrl(path);
    return data.publicUrl;
  };

  const handleSend = async () => {
    const trimmed = text.trim();
    if (!trimmed && !selectedImage) return;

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
        if (uploadedUrl) {
          mediaUrl = uploadedUrl;
          mediaType = "image";
        }
      }

      const result = await sendMessage(conversationId, trimmed, {
        mediaUrl,
        mediaType,
        reportId,
      });

      if (result.success) {
        setText("");
        clearImage();
        onMessageSent?.();
      }
    } finally {
      setSending(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="border-t border-neutral-200 dark:border-neutral-700 p-2">
      {imagePreview && (
        <div className="relative inline-block mb-2 ml-1">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imagePreview}
            alt="Selected"
            className="h-20 w-20 object-cover rounded-lg border border-neutral-300"
          />
          <button
            onClick={clearImage}
            className="absolute -top-1.5 -right-1.5 bg-neutral-900 text-white rounded-full p-0.5"
            aria-label="ছবি সরান"
          >
            <X className="w-3 h-3" />
          </button>
        </div>
      )}

      <div className="flex items-end gap-2">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleImageSelect}
        />
        <Button
          type="button"
          variant="ghost"
          size="icon"
          onClick={() => fileInputRef.current?.click()}
          disabled={sending}
        >
          <ImagePlus className="w-5 h-5" />
        </Button>

        <Textarea
          value={text}
          onChange={handleTextChange}
          onKeyDown={handleKeyDown}
          placeholder="একটি বার্তা লিখুন..."
          rows={1}
          className="min-h-[40px] max-h-32 resize-none flex-1"
          disabled={sending}
        />

        <Button
          type="button"
          size="icon"
          onClick={handleSend}
          disabled={sending || (!text.trim() && !selectedImage)}
        >
          {sending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </Button>
      </div>
    </div>
  );
}
