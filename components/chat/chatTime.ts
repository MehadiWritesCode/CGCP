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

import type { Locale } from "@/lib/i18n/config";
import { dateLocale, type Translator } from "@/lib/i18n/translate";

const MINUTE = 60_000;

export function dayKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
}

export function formatBubbleTime(iso: string, locale: Locale): string {
  return new Date(iso).toLocaleTimeString(dateLocale(locale), {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Label for the day separator inside a conversation. */
export function formatDayLabel(iso: string, locale: Locale, t: Translator): string {
  const date = new Date(iso);
  const now = new Date();
  const yesterday = new Date();
  yesterday.setDate(now.getDate() - 1);

  if (dayKey(iso) === dayKey(now.toISOString())) return t("chat.today");
  if (dayKey(iso) === dayKey(yesterday.toISOString())) return t("chat.yesterday");

  return date.toLocaleDateString(dateLocale(locale), {
    day: "numeric",
    month: "long",
    year: date.getFullYear() === now.getFullYear() ? undefined : "numeric",
  });
}

/** Short timestamp for a conversation row: relative when recent, a date otherwise. */
export function formatListTime(iso: string | null, locale: Locale, t: Translator): string {
  if (!iso) return "";

  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / MINUTE);

  if (diffMin < 1) return t("chat.now");

  const rtf = new Intl.RelativeTimeFormat(dateLocale(locale), { numeric: "auto" });
  if (diffMin < 60) return rtf.format(-diffMin, "minute");

  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return rtf.format(-diffHr, "hour");

  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return rtf.format(-diffDay, "day");

  return date.toLocaleDateString(dateLocale(locale), {
    day: "numeric",
    month: "short",
  });
}
