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

import { useSyncExternalStore } from "react";
import { WifiOff } from "lucide-react";
import { DEFAULT_LOCALE, LOCALE_COOKIE, isLocale, type Locale } from "@/lib/i18n/config";
import { createT } from "@/lib/i18n/translate";
import { RetryButton } from "./RetryButton";

function readLocale(): Locale {
  const match = document.cookie.match(new RegExp(`(?:^|; )${LOCALE_COOKIE}=([^;]*)`));
  return match && isLocale(match[1]) ? match[1] : DEFAULT_LOCALE;
}

const subscribe = () => () => {};

export function OfflineContent() {
  const locale = useSyncExternalStore(subscribe, readLocale, () => DEFAULT_LOCALE);
  const t = createT(locale);

  return (
    <>
      <div className="w-20 h-20 rounded-2xl bg-green-50 flex items-center justify-center mb-6">
        <WifiOff className="w-10 h-10 text-green-600" />
      </div>

      <h1 className="text-2xl font-bold text-gray-900 mb-2">{t("offline.title")}</h1>
      <p className="text-gray-500 text-sm leading-relaxed max-w-xs mb-8">{t("offline.body")}</p>

      <div className="w-full max-w-xs">
        <RetryButton label={t("offline.retry")} />
      </div>
    </>
  );
}
