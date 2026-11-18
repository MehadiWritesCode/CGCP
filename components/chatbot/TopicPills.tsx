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

import { useRef, useState, useEffect } from "react";

export type ChatTopic = "law" | "health" | "farming" | "education" | "general";

export const topics: { value: ChatTopic; label: string; emoji: string }[] = [
  { value: "general", label: "সাধারণ", emoji: "💬" },
  { value: "law", label: "আইন", emoji: "⚖️" },
  { value: "health", label: "স্বাস্থ্য", emoji: "🏥" },
  { value: "farming", label: "কৃষি", emoji: "🌾" },
  { value: "education", label: "শিক্ষা", emoji: "📚" },
];

interface Props {
  active: ChatTopic;
  onChange: (topic: ChatTopic) => void;
}

export default function TopicPills({ active, onChange }: Props) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [scrollable, setScrollable] = useState(false);

  function checkScroll() {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setScrollable(maxScroll > 4);
    setProgress(maxScroll > 0 ? el.scrollLeft / maxScroll : 0);
  }

  useEffect(() => {
    checkScroll();
    const el = scrollRef.current;
    el?.addEventListener("scroll", checkScroll);
    window.addEventListener("resize", checkScroll);
    return () => {
      el?.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, []);

  return (
    <div className="flex flex-col gap-1.5">
      {/* Scrollable pills */}
      <div
        ref={scrollRef}
        className="flex items-center gap-1.5 overflow-x-auto scrollbar-hide px-0.5 py-0.5"
      >
        {topics.map((t) => (
          <button
            key={t.value}
            onClick={() => onChange(t.value)}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all shrink-0 ${
              active === t.value
                ? "bg-green-600 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            <span>{t.emoji}</span>
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* Scroll progress strip */}
      {scrollable && (
        <div className="relative h-[2px] mx-1 rounded-full overflow-hidden">
          {/* track */}
          <div
            className="absolute inset-0 rounded-full"
            style={{ background: "rgba(203,213,225,0.4)" }}
          />
          {/* glassy thumb */}
          <div
            className="absolute top-0 h-full rounded-full transition-all duration-200 ease-out"
            style={{
              width: "16%",
              left: `${progress * 84}%`,
              background:
                "linear-gradient(to right, rgba(134,239,172,0.3), rgba(34,197,94,0.6), rgba(134,239,172,0.3))",
              boxShadow: "0 0 6px rgba(34,197,94,0.4)",
            }}
          />
        </div>
      )}
    </div>
  );
}
