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
import { Check, ChevronDown } from "lucide-react";
import type { Locale } from "@/lib/i18n/config";
import { saveLocale, useLocale, useT } from "@/lib/i18n/client";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

function FlagBD() {
  return (
    <svg viewBox="0 0 20 20" className="size-full">
      <rect width="20" height="20" fill="#006a4e" />
      <circle cx="10" cy="10" r="5.6" fill="#f42a41" />
    </svg>
  );
}

function FlagUK() {
  return (
    <svg viewBox="0 0 40 40" className="size-full">
      <rect width="40" height="40" fill="#012169" />
      <path d="M0 0L40 40M40 0L0 40" stroke="#fff" strokeWidth="7" />
      <path d="M0 0L40 40M40 0L0 40" stroke="#c8102e" strokeWidth="2.4" />
      <path d="M20 0V40M0 20H40" stroke="#fff" strokeWidth="11" />
      <path d="M20 0V40M0 20H40" stroke="#c8102e" strokeWidth="6.5" />
    </svg>
  );
}

function Flag({ locale }: { locale: Locale }) {
  return (
    <span className="inline-flex h-6 w-6 shrink-0 overflow-hidden rounded-full shadow-sm ring-1 ring-black/10">
      {locale === "bn" ? <FlagBD /> : <FlagUK />}
    </span>
  );
}

const OPTIONS: { value: Locale; full: string }[] = [
  { value: "bn", full: "বাংলা" },
  { value: "en", full: "English" },
];

export default function LanguageToggle({
  className = "",
}: {
  className?: string;
}) {
  const locale = useLocale();
  const t = useT();
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const current = OPTIONS.find((o) => o.value === locale) ?? OPTIONS[0];

  function choose(next: Locale) {
    if (next === locale || pending) return;
    saveLocale(next);
    // Re-render server components with the new cookie (root layout also updates <html lang>)
    startTransition(() => router.refresh());
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={t("lang.label")}
          aria-busy={pending}
          className={`group inline-flex h-9 items-center gap-1.5 rounded-full border border-gray-200 bg-white pl-1.5 pr-2.5 text-gray-700 shadow-sm transition-colors hover:border-green-300 hover:bg-green-50 hover:text-green-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 data-[state=open]:border-green-300 data-[state=open]:bg-green-50 ${
            pending ? "opacity-70" : ""
          } ${className}`}
        >
          <Flag locale={current.value} />
          <span
            lang={current.value}
            className="hidden text-[13px] font-medium leading-normal sm:inline"
          >
            {current.full}
          </span>
          <ChevronDown className="h-3.5 w-3.5 text-gray-400 transition-transform group-data-[state=open]:rotate-180" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="z-[100] min-w-40 rounded-xl border border-green-200 !bg-white p-1.5 text-gray-700 opacity-100 shadow-xl ring-1 ring-green-200 outline-none focus:outline-none focus-visible:outline-none"
      >
        {OPTIONS.map((o) => {
          const active = o.value === locale;
          return (
            <DropdownMenuItem
              key={o.value}
              lang={o.value}
              onSelect={() => choose(o.value)}
              className={`cursor-pointer gap-2.5 rounded-lg px-2.5 py-2 text-sm focus:bg-green-50 focus:text-green-700 ${
                active
                  ? "bg-green-50 font-semibold text-green-700"
                  : "bg-white text-gray-700"
              }`}
            >
              <Flag locale={o.value} />
              <span className="flex-1 text-[14px] leading-normal">
                {o.full}
              </span>
              {active && <Check className="h-4 w-4 text-green-600" />}
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
