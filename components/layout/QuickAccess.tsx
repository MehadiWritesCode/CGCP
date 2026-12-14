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

import Link from "next/link";
import {
  Hospital,
  Phone,
  Sparkles,
  ChevronRight,
  ArrowRight,
  ShoppingCart,
} from "lucide-react";
import { getT } from "@/lib/i18n/server";

export default async function QuickAccess() {
  const t = await getT();
  const publicServices = [
    {
      icon: ShoppingCart,
      label: t("quick.bazar"),
      sub: t("quick.bazarSub"),
      href: "/services/bazar-dor",
      color: "text-amber-600",
      bg: "bg-amber-50",
      border: "hover:border-amber-200",
    },
    {
      icon: Hospital,
      label: t("quick.hospital"),
      sub: t("quick.hospitalSub"),
      href: "/services/hospitals",
      color: "text-green-600",
      bg: "bg-green-50",
      border: "hover:border-green-200",
    },
    {
      icon: Phone,
      label: t("quick.emergency"),
      sub: t("quick.emergencySub"),
      href: "/services/emergency",
      color: "text-red-600",
      bg: "bg-red-50",
      border: "hover:border-red-200",
    },
  ];

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Services */}
        <div className="lg:col-span-2 flex flex-col gap-3">
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">
            {t("quick.heading")}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {publicServices.map((s) => (
              <Link key={s.href} href={s.href}>
                <div
                  className={`flex flex-row sm:flex-col gap-3 p-4 bg-white rounded-2xl border border-gray-100 ${s.border} hover:shadow-sm transition-all group h-full items-center sm:items-start`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center shrink-0`}
                  >
                    <s.icon className={`w-5 h-5 ${s.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 text-sm">
                      {s.label}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">{s.sub}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* AI Card */}
        <Link href="/chatbot" className="lg:col-span-1">
          <div className="group relative h-full overflow-hidden rounded-2xl bg-gradient-to-br from-green-50 via-white to-emerald-50 border border-green-100 p-5 sm:p-6 flex flex-col justify-between min-h-[160px] sm:min-h-[200px] hover:border-green-300 hover:shadow-md hover:shadow-green-100 transition-all cursor-pointer">
            {/* Decorative circles */}
            <div className="pointer-events-none absolute -right-10 -top-10 w-40 h-40 rounded-full bg-green-100/70" />
            <div className="pointer-events-none absolute -left-8 -bottom-10 w-32 h-32 rounded-full bg-emerald-100/60 blur-2xl" />

            {/* Dot pattern */}
            <div
              className="pointer-events-none absolute right-0 bottom-0 w-1/2 h-1/2 opacity-40"
              style={{
                backgroundImage:
                  "radial-gradient(circle, #86efac 1px, transparent 1px)",
                backgroundSize: "14px 14px",
                maskImage:
                  "linear-gradient(to top left, black, transparent 70%)",
                WebkitMaskImage:
                  "linear-gradient(to top left, black, transparent 70%)",
              }}
            />

            <div className="relative">
              <div className="w-11 h-11 rounded-xl bg-green-600 flex items-center justify-center mb-4 shadow-sm shadow-green-200">
                <Sparkles className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold text-gray-900 text-base leading-snug mb-2">
                {t("quick.aiTitle")}
              </h3>
              <p className="text-gray-600 text-xs leading-relaxed">
                {t("quick.aiDesc")}
              </p>
            </div>

            <div className="relative mt-5 flex items-center gap-2 text-green-700 text-sm font-semibold">
              {t("quick.aiCta")}
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </div>
          </div>
        </Link>
      </div>
    </section>
  );
}
