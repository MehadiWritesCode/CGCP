"use client";

import { useEffect, useRef } from "react";
import { Bot, User } from "lucide-react";
import type { Message } from "./ChatInterface";

const suggestions = [
  "জমির আইন সম্পর্কে জানতে চাই",
  "ডায়াবেটিসের লক্ষণ কী?",
  "ধানের রোগ হলে কী করবো?",
  "SSC পরীক্ষার তারিখ কবে?",
];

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
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  return (
    <div className="flex-1 overflow-y-auto px-3 md:px-6 py-4 space-y-4 overscroll-contain scrollbar-hide">
      {messages.length === 0 && (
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
                onClick={() => onSuggestion(q)}
                className="text-xs text-left px-3 py-2.5 bg-white border border-gray-200 rounded-xl hover:border-green-300 hover:bg-green-50 transition-all text-gray-600"
              >
                {q}
              </button>
            ))}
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

      <div ref={endRef} />
    </div>
  );
}
