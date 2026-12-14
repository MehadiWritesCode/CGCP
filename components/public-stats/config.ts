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

// components/public-stats/config.ts

import type { Locale } from "@/lib/i18n/config";
import { localizeDigits, type MessageKey } from "@/lib/i18n/translate";

// Display labels live in lib/i18n/messages (category.* keys, shared with the
// citizen pages). Only non-text styling stays here.

export const PARENT_META: Record<
  string,
  { labelKey: MessageKey; emoji: string; color: string }
> = {
  crime: { labelKey: "ps.parent.crime", emoji: "🚨", color: "bg-red-500" },
  urban: { labelKey: "ps.parent.urban", emoji: "🏙️", color: "bg-blue-500" },
  emergency: {
    labelKey: "ps.parent.emergency",
    emoji: "🆘",
    color: "bg-orange-500",
  },
  health: { labelKey: "ps.parent.health", emoji: "🏥", color: "bg-green-500" },
  environment: {
    labelKey: "ps.parent.environment",
    emoji: "🌿",
    color: "bg-teal-500",
  },
  power: { labelKey: "ps.parent.power", emoji: "⚡", color: "bg-yellow-500" },
  other: { labelKey: "ps.parent.other", emoji: "📋", color: "bg-gray-400" },
};

/** Percentage string with digits in the active language, e.g. "৫০%" / "50%". */
export function pct(part: number, total: number, locale: Locale): string {
  if (!total) return `${localizeDigits(0, locale)}%`;
  return `${localizeDigits(Math.round((part / total) * 100), locale)}%`;
}
