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

import { Suspense } from "react";
import Image from "next/image";
import { FileText, CheckCircle2, Users, TrendingUp } from "lucide-react";
import { getHomeStats } from "@/lib/queries/homeStats";
import { getLocale } from "@/lib/i18n/server";
import { createT, localizeDigits } from "@/lib/i18n/translate";
import type { Locale } from "@/lib/i18n/config";

function formatStat(value: number, locale: Locale, isPercent = false): string {
  if (isPercent) return `${localizeDigits(Math.round(value), locale)}%`;
  if (value >= 1000) {
    const rounded = Math.floor(value / 1000) * 1000;
    // English gets a thousands separator (12,000+); Bangla keeps Bangla digits
    const text =
      locale === "en"
        ? rounded.toLocaleString("en-US")
        : localizeDigits(rounded, locale);
    return `${text}+`;
  }
  return localizeDigits(value, locale);
}

function StatsSkeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
      {Array.from({ length: 4 }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="h-9 w-9 bg-green-100 rounded-xl mx-auto mb-3" />
          <div className="h-8 bg-green-100 rounded w-24 mx-auto mb-2" />
          <div className="h-4 bg-green-100 rounded w-20 mx-auto" />
        </div>
      ))}
    </div>
  );
}

async function StatsNumbers() {
  const [stats, locale] = await Promise.all([getHomeStats(), getLocale()]);
  const t = createT(locale);

  const statItems = [
    {
      icon: FileText,
      label: t("stats.total"),
      value: stats ? formatStat(stats.total_reports, locale) : "—",
    },
    {
      icon: CheckCircle2,
      label: t("stats.resolved"),
      value: stats ? formatStat(stats.resolved_reports, locale) : "—",
    },
    {
      icon: Users,
      label: t("stats.citizens"),
      value: stats ? formatStat(stats.total_citizens, locale) : "—",
    },
    {
      icon: TrendingUp,
      label: t("stats.rate"),
      value: stats ? formatStat(stats.resolution_rate, locale, true) : "—",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-y-8 text-center">
      {statItems.map((s, i) => (
        <div
          key={s.label}
          className={`px-4 ${i !== 0 ? "md:border-l md:border-green-100" : ""}`}
        >
          <div className="w-9 h-9 rounded-xl bg-green-600 flex items-center justify-center mx-auto mb-3 shadow-sm shadow-green-200">
            <s.icon className="w-4 h-4 text-white" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-green-700">
            {s.value}
          </p>
          <p className="text-gray-600 text-xs sm:text-sm mt-1">{s.label}</p>
        </div>
      ))}
    </div>
  );
}

export default function StatsSection() {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-6 sm:pb-10">
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-green-50 via-white to-emerald-50 border border-green-100 pt-8 sm:pt-10 pb-24 sm:pb-28 px-6">
        {/* Soft decorative circles */}
        <div className="pointer-events-none absolute -left-12 -top-12 w-48 h-48 rounded-full bg-green-100/70" />
        <div className="pointer-events-none absolute -right-10 -top-14 w-56 h-56 rounded-full bg-emerald-100/70" />

        {/* Skyline strip: only the top edge fades into the card, colors stay full */}
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 h-24 sm:h-28"
          style={{
            maskImage: "linear-gradient(to top, black 70%, transparent)",
            WebkitMaskImage: "linear-gradient(to top, black 70%, transparent)",
          }}
        >
          <Image
            src="/images/stats-bg.webp"
            alt=""
            fill
            sizes="(min-width: 1152px) 1152px, 100vw"
            className="object-cover object-bottom"
          />
        </div>

        {/* Slow moving rickshaw on the road (hidden for reduced-motion users) */}
        <div
          className="pointer-events-none absolute bottom-1 left-0 hidden sm:block motion-reduce:hidden"
          style={{ animation: "rickshaw-drive 28s linear infinite" }}
        >
          <Image src="/images/rickshaw.png" alt="" width={72} height={72} />
        </div>

        <div className="relative">
          <Suspense fallback={<StatsSkeleton />}>
            <StatsNumbers />
          </Suspense>
        </div>
      </div>
    </section>
  );
}
