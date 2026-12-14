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

import { useState, useRef, useEffect } from "react";
import { Menu, ArrowLeft, Volume2, VolumeX } from "lucide-react";
import { useRouter } from "next/navigation";
import { sendChatMessage } from "@/app/chatbot/actions";
import MessageList from "./MessageList";
import InputBar from "./InputBar";
import TopicPills, { type ChatTopic } from "./TopicPills";
import LanguageToggle from "@/components/layout/LanguageToggle";
import { useT } from "@/lib/i18n/client";

import dynamic from "next/dynamic";

const ChatDrawer = dynamic(() => import("./ChatDrawer"));
const DesktopSidebar = dynamic(() => import("./DesktopChatSidebar"));

export interface Message {
  role: "user" | "assistant";
  content: string;
}

export interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  topic: ChatTopic;
  createdAt: Date;
}

function generateId() {
  return Math.random().toString(36).substring(2, 9);
}

function newSession(topic: ChatTopic = "general"): ChatSession {
  return {
    id: generateId(),
    title: "",
    messages: [],
    topic,
    createdAt: new Date(),
  };
}

const STORAGE_KEY = "cgcp-chat-sessions";

function loadSessions(): ChatSession[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return [newSession()];
    const parsed = JSON.parse(saved);
    return parsed.map((s: ChatSession) => ({
      ...s,
      createdAt: new Date(s.createdAt),
    }));
  } catch {
    return [newSession()];
  }
}

export default function ChatInterface() {
  const [sessions, setSessions] = useState<ChatSession[]>([newSession()]);
  const [activeId, setActiveId] = useState<string>("");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false); // off by default
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const t = useT();

  useEffect(() => {
    const loaded = loadSessions();
    setSessions(loaded);
    setActiveId(loaded[0].id);
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    localStorage.setItem(STORAGE_KEY, JSON.stringify(sessions));
  }, [sessions, hydrated]);

  const activeSession = sessions.find((s) => s.id === activeId);

  useEffect(() => {
    document.body.style.overflow = drawerOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  function update(id: string, updates: Partial<ChatSession>) {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    );
  }

  function handleNewChat() {
    const s = newSession(activeSession?.topic ?? "general");
    setSessions((prev) => [s, ...prev]);
    setActiveId(s.id);
    setDrawerOpen(false);
    setInput("");
  }

  function handleDelete(id: string) {
    if (sessions.length === 1) {
      const s = newSession();
      setSessions([s]);
      setActiveId(s.id);
      return;
    }
    const remaining = sessions.filter((s) => s.id !== id);
    setSessions(remaining);
    if (activeId === id) setActiveId(remaining[0].id);
  }

  async function sendMessage() {
    if (!input.trim() || loading || !activeSession) return;
    const userText = input.trim();
    setInput("");
    setLoading(true);

    const userMsg: Message = { role: "user", content: userText };
    const updated = [...activeSession.messages, userMsg];
    const title =
      activeSession.messages.length === 0
        ? userText.slice(0, 30)
        : activeSession.title;
    update(activeId, { messages: updated, title });

    try {
      const data = await sendChatMessage(updated, activeSession.topic);
      update(activeId, {
        messages: [
          ...updated,
          {
            role: "assistant",
            content: data.message ?? t("cb.noAnswer"),
          },
        ],
        title,
      });
    } catch {
      update(activeId, {
        messages: [
          ...updated,
          {
            role: "assistant",
            content: t("cb.connError"),
          },
        ],
      });
    }

    setLoading(false);
    inputRef.current?.focus();
  }

  if (!hydrated) return null;

  return (
    <>
      <style>{`.scrollbar-hide{-ms-overflow-style:none;scrollbar-width:none}.scrollbar-hide::-webkit-scrollbar{display:none}`}</style>

      <ChatDrawer
        open={drawerOpen}
        sessions={sessions}
        activeId={activeId}
        onClose={() => setDrawerOpen(false)}
        onNewChat={handleNewChat}
        onSelect={(id) => {
          setActiveId(id);
          setDrawerOpen(false);
        }}
        onDelete={handleDelete}
        onBack={() => router.back()}
      />

      <div className="flex" style={{ height: "100dvh" }}>
        <DesktopSidebar
          sessions={sessions}
          activeId={activeId}
          onSelect={setActiveId}
          onDelete={handleDelete}
          onNewChat={handleNewChat}
        />

        <div className="flex flex-col flex-1 bg-[#f6fbf7] min-w-0">
          <header className="bg-white border-b border-green-100 shrink-0">
            <div className="px-3 pt-3 pb-2 flex items-center justify-between gap-2">
              {/* Mobile: open history */}
              <button
                onClick={() => setDrawerOpen(true)}
                aria-label={t("cb.menu")}
                title={t("cb.menu")}
                className="md:hidden w-10 h-10 rounded-xl flex items-center justify-center hover:bg-green-50 active:bg-green-100 transition-colors"
              >
                <Menu className="w-5 h-5 text-gray-700" />
              </button>

              <span className="flex-1 text-center md:text-left text-base font-semibold text-gray-800 truncate">
                {t("cb.title")}
              </span>

              {/* Voice (read-aloud) toggle — off by default */}
              <button
                onClick={() => setVoiceEnabled((v) => !v)}
                aria-label={t("cb.voiceToggle")}
                aria-pressed={voiceEnabled}
                title={t("cb.voiceToggle")}
                className={`h-10 w-10 md:w-auto md:px-3 rounded-xl flex items-center justify-center gap-1.5 text-sm shrink-0 transition-colors ${
                  voiceEnabled
                    ? "bg-green-100 text-green-700"
                    : "text-gray-500 hover:bg-green-50"
                }`}
              >
                {voiceEnabled ? (
                  <Volume2 className="w-5 h-5" />
                ) : (
                  <VolumeX className="w-5 h-5" />
                )}
                <span className="hidden md:inline">
                  {voiceEnabled ? t("cb.voiceOn") : t("cb.voiceOff")}
                </span>
              </button>

              {/* Desktop only: language + back (on mobile they live in the menu) */}
              <div className="hidden md:flex items-center gap-1.5 shrink-0 md:ml-2">
                <LanguageToggle />
                <button
                  onClick={() => router.back()}
                  aria-label={t("cb.back")}
                  title={t("cb.back")}
                  className="h-10 px-3 rounded-xl hover:bg-green-50 flex items-center justify-center gap-1.5 text-sm text-gray-600 transition-colors"
                >
                  <ArrowLeft className="w-5 h-5" />
                  <span>{t("cb.back")}</span>
                </button>
              </div>
            </div>

            <div className="px-3 pb-2.5 md:px-4">
              <TopicPills
                active={activeSession?.topic ?? "general"}
                onChange={(topic) => update(activeId, { topic })}
              />
            </div>
          </header>

          <MessageList
            messages={activeSession?.messages ?? []}
            loading={loading}
            voiceEnabled={voiceEnabled}
            onSuggestion={(text) => {
              setInput(text);
              inputRef.current?.focus();
            }}
          />

          <InputBar
            value={input}
            loading={loading}
            onChange={setInput}
            onSend={sendMessage}
            onFocusRef={(el) => {
              (
                inputRef as React.MutableRefObject<HTMLInputElement | null>
              ).current = el;
            }}
          />
        </div>
      </div>
    </>
  );
}
