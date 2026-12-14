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

import { Plus, Trash2, MessageSquare } from "lucide-react";
import type { ChatSession } from "./ChatInterface";
import Image from "next/image";
import { useT } from "@/lib/i18n/client";

interface Props {
  sessions: ChatSession[];
  activeId: string;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
  onNewChat: () => void;
}

export default function DesktopSidebar({
  sessions,
  activeId,
  onSelect,
  onDelete,
  onNewChat,
}: Props) {
  const t = useT();
  return (
    <aside className="hidden md:flex flex-col w-64 bg-white border-r border-gray-100 shrink-0">
      {/* Brand */}
      <div className="flex items-center gap-2 px-4 pt-4 pb-3">
        <div className="w-8 h-8 rounded-md overflow-hidden shrink-0">
          <Image
            src="/logo.png"
            alt="CGCP Logo"
            width={32}
            height={32}
            className="w-full h-full object-cover"
          />
        </div>
        <span className="text-base font-semibold text-gray-800">CGCP AI</span>
      </div>

      {/* The one and only "new chat" button */}
      <div className="px-3 pb-3">
        <button
          onClick={onNewChat}
          className="w-full flex items-center justify-center gap-2 text-sm font-semibold text-white bg-green-600 hover:bg-green-700 active:bg-green-800 py-2.5 rounded-xl shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          {t("cb.newChat")}
        </button>
      </div>

      <p className="px-4 pb-1.5 pt-2 text-xs font-medium text-gray-500 border-t border-gray-100">
        {t("cb.history")}
      </p>

      {/* Session list */}
      <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-0.5 scrollbar-hide">
        {sessions.map((s) => (
          <div
            key={s.id}
            onClick={() => onSelect(s.id)}
            className={`group flex items-center gap-2.5 px-3 py-2.5 rounded-xl cursor-pointer transition-colors ${
              activeId === s.id
                ? "bg-green-50 text-green-700 font-medium"
                : "text-gray-600 hover:bg-gray-50 hover:text-gray-800"
            }`}
          >
            <MessageSquare className="w-4 h-4 shrink-0 opacity-60" />
            <span className="text-sm flex-1 truncate">
              {s.title ? s.title : t("cb.currentChat")}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete(s.id);
              }}
              aria-label="Delete"
              className="opacity-0 group-hover:opacity-100 focus:opacity-100 w-6 h-6 rounded-lg flex items-center justify-center hover:bg-red-100 transition-all shrink-0"
            >
              <Trash2 className="w-3.5 h-3.5 text-red-400" />
            </button>
          </div>
        ))}
      </div>
    </aside>
  );
}
