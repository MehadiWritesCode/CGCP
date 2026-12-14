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
import { Bot, User, Volume2, VolumeX } from "lucide-react";
import ReactMarkdown from "react-markdown";
import type { Message } from "./ChatInterface";
import { useT } from "@/lib/i18n/client";

const SUGGESTION_KEYS = ["cb.suggest1", "cb.suggest2", "cb.suggest3", "cb.suggest4"] as const;

const currentAudios: HTMLAudioElement[] = [];

let stopRequested = false;

function speak(text: string) {
  stopRequested = false;
  // Pick the voice from the script of the text, so it matches what the AI actually wrote
  const lang = /[\u0980-\u09FF]/.test(text) ? "bn" : "en";
  currentAudios.forEach((a) => {
    a.pause();
    a.src = "";
  });
  currentAudios.length = 0;

  const maxLen = 200;
  const chunks: string[] = [];
  for (let i = 0; i < text.length; i += maxLen) {
    chunks.push(text.slice(i, i + maxLen));
  }

  let idx = 0;
  function playNext() {
    if (idx >= chunks.length || stopRequested) return;
    const url = `/api/tts?lang=${lang}&text=${encodeURIComponent(chunks[idx])}`;
    idx++;
    const audio = new Audio(url);
    currentAudios.push(audio);
    audio.onended = () => playNext();
    audio.onerror = () => playNext();
    audio.play().catch(() => playNext());
  }

  playNext();
}

function stopSpeaking() {
  stopRequested = true;
  currentAudios.forEach((a) => {
    a.pause();
    a.src = "";
  });
  currentAudios.length = 0;
}

interface Props {
  messages: Message[];
  loading: boolean;
  onSuggestion: (text: string) => void;
}

export default function MessageList({
  messages,
  loading,
  onSuggestion,
}: Props) {
  const t = useT();
  const endRef = useRef<HTMLDivElement>(null);
  const unlockedRef = useRef(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const voiceEnabledRef = useRef(true);

  // autoplay unlock
  useEffect(() => {
    const firstUser = messages.find((m) => m.role === "user");
    if (firstUser && !unlockedRef.current) {
      unlockedRef.current = true;
      const silent = new Audio("/api/tts?text=.");
      silent.volume = 0;
      silent.play().catch(() => {});
    }
  }, [messages]);

  useEffect(() => {
    voiceEnabledRef.current = voiceEnabled;
    if (!voiceEnabled) stopSpeaking();
  }, [voiceEnabled]);

  // auto speak
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
    const last = messages[messages.length - 1];
    if (last?.role === "assistant" && voiceEnabledRef.current) {
      setTimeout(() => speak(last.content), 300);
    }
  }, [messages]);

  function toggleVoice() {
    setVoiceEnabled((v) => !v);
  }

  return (
    <div className="flex-1 overflow-y-auto px-3 md:px-6 py-4 space-y-4 overscroll-contain scrollbar-hide">
      {/* Voice toggle button */}
      <div className="flex justify-end sticky top-0 z-10 pb-1">
        <button
          onClick={toggleVoice}
          className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border transition-all ${
            voiceEnabled
              ? "bg-green-50 border-green-200 text-green-600"
              : "bg-gray-100 border-gray-200 text-gray-400"
          }`}
        >
          {voiceEnabled ? (
            <>
              <Volume2 className="w-3.5 h-3.5" /> {t("cb.voiceOn")}
            </>
          ) : (
            <>
              <VolumeX className="w-3.5 h-3.5" /> {t("cb.voiceOff")}
            </>
          )}
        </button>
      </div>

      {messages.length === 0 && (
        <div className="flex flex-col items-center justify-center h-full text-center space-y-5 py-8">
          <div className="w-14 h-14 rounded-2xl bg-green-100 flex items-center justify-center">
            <Bot className="w-7 h-7 text-green-600" />
          </div>
          <div>
            <h2 className="font-semibold text-gray-800">{t("cb.title")}</h2>
            <p className="text-sm text-gray-400 mt-1 max-w-xs">
              {t("cb.welcomeSub")}
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-sm">
            {SUGGESTION_KEYS.map((key) => {
              const q = t(key);
              return (
                <button
                  key={key}
                  onClick={() => onSuggestion(q)}
                  className="text-xs text-left px-3 py-2.5 bg-white border border-gray-200 rounded-xl hover:border-green-300 hover:bg-green-50 transition-all text-gray-600"
                >
                  {q}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {messages.map((msg, i) => (
        <div
          key={i}
          className={`flex gap-2.5 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
        >
          {msg.role === "assistant" && (
            <div className="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center shrink-0 mt-0.5">
              <Bot className="w-3.5 h-3.5 text-green-600" />
            </div>
          )}
          <div
            className={`max-w-[80%] md:max-w-[70%] rounded-2xl px-4 py-2.5 ${
              msg.role === "user"
                ? "bg-green-600 text-white rounded-tr-sm"
                : "bg-white border border-gray-100 text-gray-800 rounded-tl-sm shadow-sm"
            }`}
          >
            <ReactMarkdown>{msg.content}</ReactMarkdown>

            {msg.role === "assistant" && (
              <div className="flex gap-2 mt-1.5">
                <button
                  onClick={() => speak(msg.content)}
                  className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-green-600 transition-colors"
                >
                  <Volume2 className="w-3 h-3" /> {t("cb.listenAgain")}
                </button>
                <button
                  onClick={stopSpeaking}
                  className="flex items-center gap-1 text-[10px] text-gray-400 hover:text-red-500 transition-colors"
                >
                  <VolumeX className="w-3 h-3" /> {t("cb.stop")}
                </button>
              </div>
            )}
          </div>
          {msg.role === "user" && (
            <div className="w-7 h-7 rounded-full bg-gray-200 flex items-center justify-center shrink-0 mt-0.5">
              <User className="w-3.5 h-3.5 text-gray-500" />
            </div>
          )}
        </div>
      ))}

      {loading && (
        <div className="flex gap-2.5 justify-start">
          <div className="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center shrink-0 mt-0.5">
            <Bot className="w-3.5 h-3.5 text-green-600" />
          </div>
          <div className="bg-white border border-gray-100 rounded-2xl rounded-tl-sm px-4 py-3 shadow-sm">
            <div className="flex items-center gap-1">
              {[0, 150, 300].map((delay) => (
                <div
                  key={delay}
                  className="w-1.5 h-1.5 bg-green-400 rounded-full animate-bounce"
                  style={{ animationDelay: `${delay}ms` }}
                />
              ))}
            </div>
          </div>
        </div>
      )}

      <div ref={endRef} />
    </div>
  );
}
