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

interface TypingIndicatorProps {
  visible: boolean;
  label?: string;
}

export function TypingIndicator({ visible, label }: TypingIndicatorProps) {
  if (!visible) return null;

  return (
    <div className="flex items-center gap-2 px-3 py-1.5 text-xs text-neutral-500">
      <div className="flex gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-bounce [animation-delay:-0.3s]" />
        <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-bounce [animation-delay:-0.15s]" />
        <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 animate-bounce" />
      </div>
      <span>{label ? `${label} লিখছেন...` : "লিখছেন..."}</span>
    </div>
  );
}
