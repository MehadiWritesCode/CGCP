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

import type { Locale } from "./config";
import { bn } from "./messages/bn";
import { en } from "./messages/en";

export type MessageKey = keyof typeof bn;
export type Translator = (
  key: MessageKey,
  vars?: Record<string, string | number>,
) => string;

const dictionaries: Record<Locale, Record<MessageKey, string>> = { bn, en };

/** Plain function (no React / no next/headers) so server and client can share it. */
export function createT(locale: Locale): Translator {
  const dict = dictionaries[locale];
  return (key, vars) => {
    let text: string = dict[key] ?? bn[key] ?? key;
    if (vars) {
      for (const [k, v] of Object.entries(vars)) {
        text = text.split(`{${k}}`).join(String(v));
      }
    }
    return text;
  };
}

const BN_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export function toBengaliDigits(value: number | string): string {
  return String(value).replace(/\d/g, (d) => BN_DIGITS[Number(d)]);
}

/** Digits follow the language: ১২৩ in Bangla, 123 in English. */
export function localizeDigits(value: number | string, locale: Locale): string {
  return locale === "bn" ? toBengaliDigits(value) : String(value);
}

export function currentYear(locale: Locale): string {
  return localizeDigits(new Date().getFullYear(), locale);
}

/** True when `key` is a real message key (for dynamic keys like `status.${value}`). */
export function hasMessage(key: string): key is MessageKey {
  return key in bn;
}

/** Dynamic lookup with a fallback, e.g. tOr(t, `status.${s}`, s). */
export function tOr(t: Translator, key: string, fallback: string): string {
  return hasMessage(key) ? t(key) : fallback;
}

/** Locale tag for Date / Intl formatting. */
export function dateLocale(locale: Locale): string {
  return locale === "bn" ? "bn-BD" : "en-GB";
}
