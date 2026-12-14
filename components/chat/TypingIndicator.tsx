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

import { useT } from "@/lib/i18n/client";

interface TypingIndicatorProps {
  visible: boolean;
  label?: string;
}

export function TypingIndicator({ visible, label }: TypingIndicatorProps) {
  const t = useT();
  if (!visible) return null;

  const text = label ? t("chat.typingName", { name: label }) : t("chat.typing");

  return (
    <div
      className="mt-2 flex items-center gap-2"
      role="status"
      aria-live="polite"
    >
      <div className="flex items-center gap-1 rounded-2xl rounded-bl-md border border-neutral-200 bg-white px-3.5 py-3 shadow-sm">
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400 [animation-delay:-0.3s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400 [animation-delay:-0.15s]" />
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neutral-400" />
      </div>
      <span className="sr-only">{text}</span>
    </div>
  );
}
