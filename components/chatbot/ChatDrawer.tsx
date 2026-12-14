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

import { Plus, Trash2, MessageSquare, X } from "lucide-react";
import type { ChatSession } from "./ChatInterface";
import { useT } from "@/lib/i18n/client";
import { sessionTitle } from "./sessionTitle";

interface Props {
  open: boolean;
  sessions: ChatSession[];
  activeId: string;
  onClose: () => void;
  onNewChat: () => void;
  onSelect: (id: string) => void;
  onDelete: (id: string) => void;
}

export default function ChatDrawer({
  open,
  sessions,
  activeId,
  onClose,
  onNewChat,
  onSelect,
  onDelete,
}: Props) {
  const t = useT();
  return (
    <>
      {open && (
        <div className="fixed inset-0 z-40 bg-black/40" onClick={onClose} />
      )}
      <div
        className={`fixed z-50 top-0 left-0 h-full w-72 bg-white flex flex-col shadow-2xl transition-transform duration-300 ease-in-out ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 shrink-0">
          <h2 className="font-semibold text-sm text-gray-700">
            {t("cb.history")}
          </h2>
          <div className="flex items-center gap-1">
            <button
              onClick={onNewChat}
              className="flex items-center gap-1.5 text-xs font-medium text-green-600 bg-green-50 hover:bg-green-100 px-3 py-1.5 rounded-lg transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              {t("cb.newChat")}
            </button>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-lg hover:bg-gray-100 flex items-center justify-center ml-1"
            >
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-2 space-y-0.5 scrollbar-hide">
          {sessions.length === 0 && (
            <p className="text-xs text-gray-400 text-center py-8">
              {t("cb.noChats")}
            </p>
          )}
          {sessions.map((s) => (
            <div
              key={s.id}
              onClick={() => onSelect(s.id)}
              className={`flex items-center gap-2.5 px-3 py-3 rounded-xl cursor-pointer transition-colors ${
                activeId === s.id
                  ? "bg-green-50 text-green-700"
                  : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
              }`}
            >
              <MessageSquare className="w-4 h-4 shrink-0 opacity-60" />
              <span className="text-sm flex-1 truncate">{sessionTitle(s.title, t)}</span>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(s.id);
                }}
                className="w-6 h-6 rounded-lg flex items-center justify-center hover:bg-red-100 active:bg-red-100 transition-all shrink-0 opacity-40 hover:opacity-100"
              >
                <Trash2 className="w-3.5 h-3.5 text-red-400" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
