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

import { Send, Loader2, Mic, Square } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useRef, useState, useEffect } from "react";
import { useLocale, useT } from "@/lib/i18n/client";

interface SpeechRecognitionEvent extends Event {
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionInstance extends EventTarget {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start(): void;
  stop(): void;
  onresult: ((e: SpeechRecognitionEvent) => void) | null;
  onerror: ((e: Event) => void) | null;
  onend: (() => void) | null;
}

interface Props {
  value: string;
  loading: boolean;
  onChange: (val: string) => void;
  onSend: () => void;
  onFocusRef?: (el: HTMLInputElement | null) => void;
}

export default function InputBar({
  value,
  loading,
  onChange,
  onSend,
  onFocusRef,
}: Props) {
  const t = useT();
  const locale = useLocale();
  const [recording, setRecording] = useState(false);
  const [supported, setSupported] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    setSupported(
      "SpeechRecognition" in window || "webkitSpeechRecognition" in window,
    );
  }, []);

  function startRecording() {
    const w = window as Window & {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SR = w.SpeechRecognition || w.webkitSpeechRecognition;
    if (!SR) return;

    const recognition = new SR();
    recognition.lang = locale === "bn" ? "bn-BD" : "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onresult = (e: SpeechRecognitionEvent) => {
      const transcript = e.results[0][0].transcript;
      onChange(transcript);
    };

    recognition.onerror = () => {
      setRecording(false);
    };

    recognition.onend = () => {
      setRecording(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    onChange("");
    setRecording(true);
  }

  function stopRecording() {
    recognitionRef.current?.stop();
    setRecording(false);
  }

  return (
    <div className="bg-[#f6fbf7] px-3 pt-2 pb-3 shrink-0">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center gap-2 bg-white border border-green-200 rounded-3xl shadow-md shadow-green-900/5 p-1.5 focus-within:border-green-400 focus-within:ring-2 focus-within:ring-green-100 transition-all">
          {supported && (
            <button
              type="button"
              onClick={recording ? stopRecording : startRecording}
              disabled={loading}
              aria-label="Voice input"
              className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                recording
                  ? "bg-red-500 hover:bg-red-600 animate-pulse"
                  : "bg-green-50 hover:bg-green-100 disabled:opacity-50"
              }`}
            >
              {recording ? (
                <Square className="w-4 h-4 text-white fill-white" />
              ) : (
                <Mic className="w-5 h-5 text-green-600" />
              )}
            </button>
          )}

          <Input
            ref={onFocusRef}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                onSend();
              }
            }}
            placeholder={recording ? t("cb.placeholderRec") : t("cb.placeholder")}
            className="flex-1 h-11 border-0 shadow-none bg-transparent text-base focus-visible:ring-0 focus-visible:border-0"
            disabled={loading || recording}
          />

          <button
            onClick={onSend}
            disabled={loading || !value.trim() || recording}
            aria-label="Send"
            className="w-11 h-11 rounded-full bg-green-600 hover:bg-green-700 disabled:bg-green-200 flex items-center justify-center shrink-0 transition-colors"
          >
            {loading ? (
              <Loader2 className="w-4 h-4 text-white animate-spin" />
            ) : (
              <Send className="w-4 h-4 text-white" />
            )}
          </button>
        </div>
        <p className="text-center text-xs text-gray-500 mt-2">
          {t("cb.disclaimer")}
        </p>
      </div>
    </div>
  );
}
