"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Send,
  Plus,
  Trash2,
  Bot,
  User,
  Loader2,
  MessageSquare,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";

type ChatTopic = "law" | "health" | "farming" | "education" | "general";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface ChatSession {
  id: string;
  title: string;
  messages: Message[];
  topic: ChatTopic;
  createdAt: Date;
}

const topics: { value: ChatTopic; label: string; emoji: string }[] = [
  { value: "general", label: "সাধারণ", emoji: "💬" },
  { value: "law", label: "আইন", emoji: "⚖️" },
  { value: "health", label: "স্বাস্থ্য", emoji: "🏥" },
  { value: "farming", label: "কৃষি", emoji: "🌾" },
  { value: "education", label: "শিক্ষা", emoji: "📚" },
];

const suggestions = [
  "জমির আইন সম্পর্কে জানতে চাই",
  "ডায়াবেটিসের লক্ষণ কী?",
  "ধানের রোগ হলে কী করবো?",
  "SSC পরীক্ষার তারিখ কবে?",
];

function generateId() {
  return Math.random().toString(36).substring(2, 9);
}

function newSession(topic: ChatTopic = "general"): ChatSession {
  return {
    id: generateId(),
    title: "নতুন চ্যাট",
    messages: [],
    topic,
    createdAt: new Date(),
  };
}

export default function ChatbotPage() {
  const [sessions, setSessions] = useState<ChatSession[]>([newSession()]);
  const [activeId, setActiveId] = useState(sessions[0].id);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const activeSession = sessions.find((s) => s.id === activeId)!;

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeSession?.messages, loading]);

  useEffect(() => {
    if (drawerOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [drawerOpen]);

  function updateSession(id: string, updates: Partial<ChatSession>) {
    setSessions((prev) =>
      prev.map((s) => (s.id === id ? { ...s, ...updates } : s)),
    );
  }

  function handleNewChat() {
    const session = newSession(activeSession?.topic ?? "general");
    setSessions((prev) => [session, ...prev]);
    setActiveId(session.id);
    setDrawerOpen(false);
    setInput("");
  }

  function handleDeleteSession(id: string) {
    if (sessions.length === 1) {
      const session = newSession();
      setSessions([session]);
      setActiveId(session.id);
      return;
    }
    const remaining = sessions.filter((s) => s.id !== id);
    setSessions(remaining);
    if (activeId === id) setActiveId(remaining[0].id);
  }

  function handleTopicChange(topic: ChatTopic) {
    updateSession(activeId, { topic });
  }

  async function sendMessage() {
    if (!input.trim() || loading) return;

    const userText = input.trim();
    setInput("");
    setLoading(true);

    const userMessage: Message = { role: "user", content: userText };
    const updatedMessages = [...activeSession.messages, userMessage];
    const title =
      activeSession.messages.length === 0
        ? userText.slice(0, 30)
        : activeSession.title;

    updateSession(activeId, { messages: updatedMessages, title });

    try {
      const response = await fetch("/api/ai/chatbot", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: updatedMessages,
          topic: activeSession.topic,
        }),
      });

      const data = await response.json();
      const assistantMessage: Message = {
        role: "assistant",
        content: data.message ?? "দুঃখিত, উত্তর পাওয়া যায়নি।",
      };

      updateSession(activeId, {
        messages: [...updatedMessages, assistantMessage],
        title,
      });
    } catch {
      updateSession(activeId, {
        messages: [
          ...updatedMessages,
          {
            role: "assistant",
            content: "দুঃখিত, সংযোগে সমস্যা হয়েছে। আবার চেষ্টা করুন।",
          },
        ],
      });
    }

    setLoading(false);
    inputRef.current?.focus();
  }

  return (
    <>
      <style>{`
        .scrollbar-hide { -ms-overflow-style: none; scrollbar-width: none; }
        .scrollbar-hide::-webkit-scrollbar { display: none; }
      `}</style>
      {/* ── Chat History Drawer (bottom sheet on mobile, sidebar on desktop) ── */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40"
          onClick={() => setDrawerOpen(false)}
        />
      )}

      {/* Mobile: slides up from bottom. Desktop: left sidebar */}
      <div
        className={`
          fixed z-50 top-0 left-0 h-full w-72 bg-white flex flex-col
          shadow-2xl transition-transform duration-300 ease-in-out
          ${drawerOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Drawer header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 shrink-0">
          <h2 className="font-semibold text-sm text-gray-700">
            চ্যাট হিস্ট্রি
          </h2>
          <div className="flex items-center gap-1">
            <button
              onClick={handleNewChat}
              className="flex items-center gap-1.5 text-xs font-medium text-green-600 bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-lg transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              নতুন চ্যাট
            </button>
            <button
              onClick={() => setDrawerOpen(false)}
              className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors ml-1"
            >
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Session list */}
        <div className="flex-1 overflow-y-auto p-2 space-y-0.5 scrollbar-hide">
          {sessions.length === 0 && (
            <p className="text-xs text-gray-400 text-center py-8">
              কোনো চ্যাট নেই
            </p>
          )}
          {sessions.map((session) => (
            <div
              key={session.id}
              onClick={() => {
                setActiveId(session.id);
                setDrawerOpen(false);
              }}
              className={`group flex items-center gap-2.5 px-3 py-3 rounded-xl cursor-pointer transition-colors ${
                activeId === session.id
                  ? "bg-green-50 text-green-700"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
              }`}
            >
              <MessageSquare className="w-4 h-4 shrink-0 opacity-60" />
              <span className="text-sm flex-1 truncate">{session.title}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDeleteSession(session.id);
                }}
                className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded-lg flex items-center justify-center hover:bg-red-100 transition-all shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-400" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* ── Main chat area ── */}
      <div
        className="flex flex-col bg-gray-50"
        style={{
          // full viewport minus bottom nav (56px on mobile) + browser chrome
          height: "calc(100dvh - 56px)",
        }}
      >
        {/* Header */}
        <div className="bg-white border-b border-gray-100 px-3 py-2.5 flex items-center gap-2 shrink-0">
          {/* Hamburger — opens chat history drawer */}
          <button
            onClick={() => setDrawerOpen(true)}
            className="w-9 h-9 rounded-xl hover:bg-gray-100 flex items-center justify-center shrink-0 transition-colors"
            aria-label="চ্যাট হিস্ট্রি"
          >
            <MessageSquare className="w-5 h-5 text-gray-600" />
          </button>

          {/* Topic pills */}
          <div
            className="flex items-center gap-1.5 overflow-x-auto flex-1 min-w-0 scrollbar-hide"
            style={{ msOverflowStyle: "none", scrollbarWidth: "none" }}
          >
            {topics.map((topic) => (
              <button
                key={topic.value}
                onClick={() => handleTopicChange(topic.value)}
                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all shrink-0 ${
                  activeSession?.topic === topic.value
                    ? "bg-green-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                <span>{topic.emoji}</span>
                <span>{topic.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto px-3 md:px-6 py-4 space-y-4 overscroll-contain scrollbar-hide">
          {activeSession?.messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-5 py-8">
              <div className="w-14 h-14 rounded-2xl bg-green-100 flex items-center justify-center">
                <Bot className="w-7 h-7 text-green-600" />
              </div>
              <div>
                <h2 className="font-semibold text-gray-800">CGCP AI সহায়ক</h2>
                <p className="text-sm text-gray-400 mt-1 max-w-xs">
                  আইন, স্বাস্থ্য, কৃষি বা শিক্ষা বিষয়ে যেকোনো প্রশ্ন করুন
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 w-full max-w-sm">
                {suggestions.map((q) => (
                  <button
                    key={q}
                    onClick={() => {
                      setInput(q);
                      inputRef.current?.focus();
                    }}
                    className="text-xs text-left px-3 py-2.5 bg-white border border-gray-200 rounded-xl hover:border-green-300 hover:bg-green-50 transition-all text-gray-600"
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeSession?.messages.map((msg, i) => (
            <div
              key={i}
              className={`flex gap-2.5 ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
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
                <p className="text-sm leading-relaxed whitespace-pre-wrap break-words">
                  {msg.content}
                </p>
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

          <div ref={messagesEndRef} />
        </div>

        {/* Input bar */}
        <div className="bg-white border-t border-gray-100 px-3 py-2.5 shrink-0">
          <div className="flex items-center gap-2 max-w-3xl mx-auto">
            <Input
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="আপনার প্রশ্ন লিখুন..."
              className="flex-1 h-11 rounded-xl border-gray-200 text-sm bg-gray-50 focus:bg-white"
              disabled={loading}
            />
            <button
              onClick={sendMessage}
              disabled={loading || !input.trim()}
              className="w-11 h-11 rounded-xl bg-green-600 hover:bg-green-700 disabled:bg-gray-200 flex items-center justify-center shrink-0 transition-colors"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 text-white animate-spin" />
              ) : (
                <Send className="w-4 h-4 text-white" />
              )}
            </button>
          </div>
          <p className="text-center text-[10px] text-gray-300 mt-1.5">
            AI ভুল তথ্য দিতে পারে — গুরুত্বপূর্ণ বিষয়ে বিশেষজ্ঞের পরামর্শ নিন
          </p>
        </div>
      </div>
    </>
  );
}
