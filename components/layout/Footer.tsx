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
import Image from "next/image";
import { Mail } from "lucide-react";
import { getLocale } from "@/lib/i18n/server";
import { createT, currentYear } from "@/lib/i18n/translate";

const SOURCE_URL = "https://github.com/MehadiWritesCode/cgcp";

export default async function Footer() {
  const locale = await getLocale();
  const t = createT(locale);
  const year = currentYear(locale);

  const socials = [
    {
      label: t("footer.email"),
      href: "mailto:mehedihassan6838@gmail.com",
      icon: <Mail className="w-4 h-4" />,
    },
    {
      label: "GitHub",
      href: "https://github.com/MehadiWritesCode",
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
          <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.74.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.69 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.62 1.59.23 2.76.11 3.05.74.81 1.18 1.83 1.18 3.09 0 4.42-2.69 5.39-5.25 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5z" />
        </svg>
      ),
    },
    {
      label: "LinkedIn",
      href: "https://www.linkedin.com/in/mehadi-hasan-4476b1392",
      icon: (
        <svg viewBox="0 0 24 24" className="w-4 h-4" fill="currentColor">
          <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0z" />
        </svg>
      ),
    },
  ];

  const quickLinks = [
    { label: t("footer.stats"), href: "/public-stats" },
    { label: t("footer.ai"), href: "/chatbot" },
    { label: t("nav.login"), href: "/login" },
    { label: t("nav.register"), href: "/register" },
  ];

  return (
    <footer className="relative overflow-hidden border-t border-green-100 bg-gradient-to-b from-white to-green-50/60">
      {/* Soft decorative glow */}
      <div className="pointer-events-none absolute -left-24 -bottom-24 w-72 h-72 rounded-full bg-green-100/60 blur-3xl" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 pt-10 pb-6">
        <div className="grid gap-8 md:grid-cols-3">
          {/* Brand */}
          <div>
            <Link href="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl overflow-hidden bg-green-50 ring-1 ring-green-100 shadow-sm">
                <Image
                  src="/logo.png"
                  alt="CGCP Logo"
                  width={36}
                  height={36}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col leading-tight">
                <span className="font-bold text-gray-900 text-[15px]">
                  CGCP
                </span>
                <span className="text-[11px] text-gray-500">
                  {t("nav.portal")}
                </span>
              </div>
            </Link>
            <p className="mt-4 text-sm text-gray-500 leading-relaxed max-w-xs">
              {t("footer.about")}
            </p>
          </div>

          {/* Quick links */}
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">
              {t("footer.quickLinks")}
            </h3>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2.5 max-w-xs">
              {quickLinks.map((l) => (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    className="text-sm text-gray-600 hover:text-green-700 transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Developer + social */}
          <div>
            <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-4">
              {t("footer.creator")}
            </h3>
            <p className="text-sm font-semibold text-gray-800">
              {t("footer.creatorName")}
            </p>
            <p className="text-xs text-gray-500 mt-1">
              {t("footer.madeWithLove")}
            </p>
            <div className="flex items-center gap-2.5 mt-4">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target={s.href.startsWith("http") ? "_blank" : undefined}
                  rel="noopener noreferrer"
                  aria-label={s.label}
                  title={s.label}
                  className="w-9 h-9 rounded-full bg-white border border-green-100 text-gray-600 flex items-center justify-center shadow-sm hover:text-white hover:bg-green-600 hover:border-green-600 hover:-translate-y-0.5 transition-all"
                >
                  {s.icon}
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 pt-5 border-t border-green-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-center">
          <p className="text-xs text-gray-400">
            {t("footer.copy", { year })}
          </p>
          <p className="text-xs text-gray-400">
            {t("footer.rights")} • {t("footer.creatorName")} •{" "}
            <a
              href={SOURCE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-green-700 underline underline-offset-2 transition-colors"
            >
              {t("footer.source")}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
