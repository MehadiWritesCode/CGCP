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

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Locale } from "@/lib/i18n/config";
import { saveLocale, useLocale, useT } from "@/lib/i18n/client";

const OPTIONS: { value: Locale; short: string; full: string }[] = [
  { value: "bn", short: "বাং", full: "বাংলা" },
  { value: "en", short: "EN", full: "English" },
];

export default function LanguageToggle({ className = "" }: { className?: string }) {
  const locale = useLocale();
  const t = useT();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function choose(next: Locale) {
    if (next === locale || pending) return;
    saveLocale(next);
    // Re-render server components with the new cookie (root layout also updates <html lang>)
    startTransition(() => router.refresh());
  }

  return (
    <div
      role="group"
      aria-label={t("lang.label")}
      aria-busy={pending}
      className={`inline-flex items-center rounded-full border border-gray-200 bg-white p-0.5 shadow-sm ${
        pending ? "opacity-70" : ""
      } ${className}`}
    >
      {OPTIONS.map((o) => {
        const active = o.value === locale;
        return (
          <button
            key={o.value}
            type="button"
            lang={o.value}
            title={o.full}
            aria-label={o.full}
            aria-pressed={active}
            onClick={() => choose(o.value)}
            className={`h-8 min-w-10 rounded-full px-2.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 ${
              active
                ? "bg-green-600 text-white shadow-sm"
                : "text-gray-600 hover:bg-green-50 hover:text-green-700"
            }`}
          >
            {o.short}
          </button>
        );
      })}
    </div>
  );
}
