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

import { useRouter, usePathname } from "next/navigation";
import { ChevronLeft, Phone } from "lucide-react";

const routeMeta: Record<string, { title: string; accent: string }> = {
  "/services/emergency": {
    title: "জরুরি সেবা",
    accent: "from-red-600 to-red-500",
  },
  "/services/hospitals": {
    title: "হাসপাতাল",
    accent: "from-green-600 to-emerald-500",
  },
  "/services/exam-results": {
    title: "পরীক্ষার ফলাফল",
    accent: "from-blue-600 to-blue-500",
  },
};

const fallbackMeta = {
  title: "সেবা",
  accent: "from-gray-700 to-gray-600",
};

export default function ServicesLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  // match longest prefix
  const meta =
    Object.entries(routeMeta)
      .sort((a, b) => b[0].length - a[0].length)
      .find(([key]) => pathname.startsWith(key))?.[1] ?? fallbackMeta;

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* ── Navbar ── */}
      <header
        className={`bg-gradient-to-r ${meta.accent} shadow-md sticky top-0 z-50`}
      >
        <div className="max-w-4xl mx-auto flex items-center gap-3 px-3 h-14">
          {/* Back button */}
          <button
            onClick={() => router.back()}
            aria-label="পেছনে যান"
            className="flex items-center justify-center w-9 h-9 rounded-xl bg-white/15 hover:bg-white/25 active:scale-95 transition-all duration-150 shrink-0"
          >
            <ChevronLeft className="w-5 h-5 text-white" strokeWidth={2.5} />
          </button>

          {/* Title */}
          <div className="flex-1 min-w-0">
            <h1 className="text-white font-bold text-[16px] leading-tight truncate">
              {meta.title}
            </h1>
          </div>

          {/* Emergency quick-dial pill (only on non-emergency pages) */}
          {!pathname.startsWith("/services/emergency") && (
            <a
              href="tel:999"
              className="flex items-center gap-1.5 bg-red-500 hover:bg-red-600 active:scale-95 transition-all duration-150 text-white text-[12px] font-bold px-3 py-1.5 rounded-xl shadow-sm"
            >
              <Phone className="w-3.5 h-3.5" />
              999
            </a>
          )}
        </div>

        {/* Bottom accent line */}
        <div className="h-[2px] bg-white/10" />
      </header>

      {/* ── Page content ── */}
      <div className="flex-1">{children}</div>
    </div>
  );
}
