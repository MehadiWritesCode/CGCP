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
import { MessageSquare, ArrowLeft, Bot } from "lucide-react";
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
      />

      <div className="flex" style={{ height: "100dvh" }}>
        <DesktopSidebar
          sessions={sessions}
          activeId={activeId}
          onSelect={setActiveId}
          onDelete={handleDelete}
          onNewChat={handleNewChat}
        />

        <div className="flex flex-col flex-1 bg-gray-50 min-w-0">
          <div className="bg-white px-3 pt-3 pb-2 flex items-center justify-between shrink-0">
            <button
              onClick={() => setDrawerOpen(true)}
              className={`md:hidden w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${
                drawerOpen ? "bg-green-100" : "hover:bg-gray-100"
              }`}
            >
              <MessageSquare
                className={`w-5 h-5 ${drawerOpen ? "text-green-600" : "text-gray-600"}`}
              />
            </button>

            <div className="flex items-center gap-2 mx-auto md:mx-0">
              <div className="w-7 h-7 rounded-full bg-green-100 flex items-center justify-center md:hidden">
                <Bot className="w-4 h-4 text-green-600" />
              </div>
              <span className="text-sm font-semibold text-gray-800">
                {t("cb.title")}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <LanguageToggle />
              <button
                onClick={() => router.back()}
                className="w-9 h-9 rounded-xl hover:bg-gray-100 flex items-center justify-center transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
            </div>
          </div>

          <div className="bg-white px-3 pb-2 shrink-0">
            <TopicPills
              active={activeSession?.topic ?? "general"}
              onChange={(topic) => update(activeId, { topic })}
            />
          </div>

          <MessageList
            messages={activeSession?.messages ?? []}
            loading={loading}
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
