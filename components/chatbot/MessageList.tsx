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

import { useEffect, useRef } from "react";
import { User, Volume2, VolumeX } from "lucide-react";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import type { Message } from "./ChatInterface";
import { useT } from "@/lib/i18n/client";

const SUGGESTIONS = [
  { key: "cb.suggest1", emoji: "⚖️", tint: "bg-indigo-50" },
  { key: "cb.suggest2", emoji: "🏥", tint: "bg-rose-50" },
  { key: "cb.suggest3", emoji: "🌾", tint: "bg-amber-50" },
  { key: "cb.suggest4", emoji: "📚", tint: "bg-sky-50" },
] as const;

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
  voiceEnabled: boolean;
  onSuggestion: (text: string) => void;
}

export default function MessageList({
  messages,
  loading,
  voiceEnabled,
  onSuggestion,
}: Props) {
  const t = useT();
  const endRef = useRef<HTMLDivElement>(null);
  const unlockedRef = useRef(false);
  const voiceEnabledRef = useRef(voiceEnabled);

  // autoplay unlock
  useEffect(() => {
    const firstUser = messages.find((m) => m.role === "user");
    if (firstUser && !unlockedRef.current && voiceEnabledRef.current) {
      unlockedRef.current = true;
      const silent = new Audio("/api/tts?text=.");
      silent.volume = 0;
      silent.play().catch(() => {});
    }
  }, [messages, voiceEnabled]);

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

  return (
    <div className="flex-1 overflow-y-auto px-3 md:px-6 py-4 overscroll-contain scrollbar-hide">
      <div className="max-w-3xl mx-auto w-full space-y-4">
      {messages.length === 0 && (
        <div className="flex flex-col items-center text-center space-y-4 md:space-y-6 pt-2 md:pt-[8vh] pb-4">
          <div className="w-28 h-20 md:w-36 md:h-24 rounded-3xl bg-white border border-green-100 shadow-sm flex items-center justify-center p-1.5">
            <Image
              src="/logo.png"
              alt="CGCP"
              width={256}
              height={171}
              priority
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <h2 className="text-lg md:text-2xl font-semibold text-gray-800">
              {t("cb.title")}
            </h2>
            <p className="text-sm md:text-base text-gray-600 mt-1.5 max-w-xs md:max-w-sm mx-auto">
              {t("cb.welcomeSub")}
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2.5 md:gap-3 w-full max-w-xl">
            {SUGGESTIONS.map(({ key, emoji, tint }) => {
              const q = t(key);
              return (
                <button
                  key={key}
                  onClick={() => onSuggestion(q)}
                  className="flex flex-col md:flex-row items-start md:items-center gap-2 md:gap-3 text-[13px] md:text-[15px] leading-snug text-left p-3 md:px-4 md:py-3.5 bg-white border border-gray-200 rounded-2xl hover:border-green-400 hover:shadow-md transition-all text-gray-700"
                >
                  <span
                    className={`w-9 h-9 rounded-xl ${tint} flex items-center justify-center text-lg shrink-0`}
                  >
                    {emoji}
                  </span>
                  <span className="flex-1">{q}</span>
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
            <div className="w-8 h-8 rounded-full bg-white border border-green-100 flex items-center justify-center shrink-0 mt-0.5 overflow-hidden">
              <Image src="/logo.png" alt="CGCP" width={32} height={21} className="w-7 h-7 object-contain" />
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
                  className="flex items-center gap-1 text-xs text-gray-500 hover:text-green-600 transition-colors"
                >
                  <Volume2 className="w-3 h-3" /> {t("cb.listenAgain")}
                </button>
                <button
                  onClick={stopSpeaking}
                  className="flex items-center gap-1 text-xs text-gray-500 hover:text-red-500 transition-colors"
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
          <div className="w-8 h-8 rounded-full bg-white border border-green-100 flex items-center justify-center shrink-0 mt-0.5 overflow-hidden">
            <Image src="/logo.png" alt="CGCP" width={32} height={21} className="w-7 h-7 object-contain" />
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
    </div>
  );
}
