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

import Link from "next/link";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  MessageCircleQuestion,
  Download,
  Menu,
  X,
  ArrowRight,
  LogIn,
  ChevronRight,
} from "lucide-react";
import { useInstallPrompt } from "@/app/hooks/useInstallPrompt";
import { useT } from "@/lib/i18n/client";
import LanguageToggle from "@/components/layout/LanguageToggle";
import { useEffect, useState } from "react";

export default function Navbar() {
  const t = useT();
  const { canInstall, handleInstall } = useInstallPrompt();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const router = useRouter();

  const toggleMenu = () => setIsOpen((v) => !v);
  const closeMenu = () => setIsOpen(false);

  // The mobile menu links mount all at once when the menu opens. Letting
  // <Link> auto-prefetch them at that moment blocks the main thread and makes
  // the menu feel laggy, so we prefetch only when a link is actually touched.
  const warm = (href: string) => () => router.prefetch(href);

  // UI only: add a shadow and stronger blur after the page is scrolled
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // UI only: close the mobile menu with the Escape key
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [isOpen]);

  return (
    <header
      // backdrop-filter is expensive to repaint (and impossible to animate
      // smoothly) on phones, so it is desktop-only and never transitioned.
      className={`fixed top-0 left-0 right-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-200 sm:backdrop-blur-md ${
        scrolled || isOpen
          ? "bg-white border-green-100 shadow-sm shadow-green-900/5"
          : "bg-white/95 sm:bg-white/70 border-transparent"
      }`}
    >
      {/* Thin brand accent line on top */}
      <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-green-500 via-emerald-400 to-green-600" />

      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo Section */}
        <Link
          href="/"
          className="group flex items-center gap-2.5 sm:gap-3 shrink-0"
          onClick={closeMenu}
        >
          <div className="relative w-9 h-9 rounded-xl overflow-hidden shrink-0 bg-green-50 ring-1 ring-green-100 shadow-sm shadow-green-200/60 transition-transform duration-300 group-hover:scale-105">
            <Image
              src="/logo.png"
              alt="CGCP Logo"
              width={36}
              height={36}
              className="w-full h-full object-cover"
              priority
            />
          </div>
          <div className="flex flex-col leading-tight">
            <span className="font-bold text-gray-900 text-[15px] tracking-tight">
              CGCP
            </span>
            <span className="hidden sm:block text-[11px] text-gray-500 font-medium">
              {t("nav.portal")}
            </span>
          </div>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden sm:flex items-center gap-2.5">
          <LanguageToggle />

          <Link href="/chatbot">
            <Button
              variant="outline"
              size="sm"
              className="h-10 px-4 gap-2 rounded-full text-xs font-medium text-green-700 border-green-200 bg-white hover:bg-green-50 hover:border-green-300 shadow-sm transition-all"
            >
              <span className="flex items-center justify-center w-5 h-5 rounded-full bg-green-600">
                <MessageCircleQuestion className="w-3 h-3 text-white" />
              </span>
              {t("nav.help")}
            </Button>
          </Link>

          {canInstall && (
            <button
              onClick={handleInstall}
              className="inline-flex items-center gap-2 px-4 h-10 text-xs font-medium text-green-700 bg-green-50 border border-green-200 hover:bg-green-100 hover:border-green-300 rounded-full transition-colors duration-200"
            >
              <Download className="w-4 h-4" />
              <span>{t("nav.install")}</span>
            </button>
          )}

          <Link href="/login">
            <Button
              variant="outline"
              size="sm"
              className="h-10 px-5 gap-2 rounded-full text-xs font-medium text-gray-700 border-gray-200 bg-white hover:text-green-700 hover:border-green-300 hover:bg-green-50 shadow-sm transition-all"
            >
              <LogIn className="w-3.5 h-3.5" />
              {t("nav.login")}
            </Button>
          </Link>

          <Link href="/register">
            <Button
              size="sm"
              className="group/btn h-10 pl-5 pr-4 gap-1.5 rounded-full text-xs font-semibold text-white bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 ring-2 ring-green-100 shadow-md shadow-green-600/30 hover:shadow-lg hover:shadow-green-600/40 transition-all duration-200"
            >
              {t("nav.register")}
              <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-0.5" />
            </Button>
          </Link>
        </div>

        {/* Mobile: language toggle + hamburger */}
        <div className="sm:hidden flex items-center gap-2">
          <LanguageToggle />
          <button
            onClick={toggleMenu}
            className={`sm:hidden flex items-center justify-center w-10 h-10 rounded-xl border transition-[background-color,border-color,transform] active:scale-95 touch-manipulation ${
              isOpen
                ? "bg-green-50 border-green-200 text-green-700"
                : "bg-white border-gray-200 text-gray-700 hover:bg-gray-50"
            }`}
            aria-label={t("nav.toggleMenu")}
            aria-expanded={isOpen}
          >
            {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile Menu */}
      {isOpen && (
        <>
          {/* Dim backdrop: tap outside to close */}
          <div
            className="sm:hidden fixed inset-0 top-16 bg-gray-900/30 -z-10"
            onClick={closeMenu}
            aria-hidden="true"
          />

          <div className="sm:hidden relative overflow-hidden bg-white border-t border-green-100 shadow-xl shadow-green-900/10 animate-in fade-in slide-in-from-top-2 duration-150">
            {/* Soft decorative glow */}
            <div className="pointer-events-none absolute -right-16 -top-16 w-48 h-48 rounded-full bg-[radial-gradient(circle,rgba(187,247,208,0.7),transparent_70%)]" />

            <div className="relative max-w-7xl mx-auto px-4 py-4 space-y-3">
              <Link
                href="/chatbot"
                prefetch={false}
                onTouchStart={warm("/chatbot")}
                onClick={closeMenu}
                className="block"
              >
                <div className="flex items-center gap-3 p-3 rounded-2xl border border-green-100 bg-gradient-to-br from-green-50 via-white to-emerald-50 hover:border-green-300 transition-colors">
                  <div className="w-10 h-10 rounded-xl bg-green-600 flex items-center justify-center shadow-sm shadow-green-200 shrink-0">
                    <MessageCircleQuestion className="w-5 h-5 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-gray-900">
                      {t("nav.help")}
                    </p>
                    <p className="text-xs text-gray-500">{t("nav.helpSub")}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-400 shrink-0" />
                </div>
              </Link>

              {canInstall && (
                <button
                  onClick={() => {
                    handleInstall();
                    closeMenu();
                  }}
                  className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-green-700 bg-green-50 border border-green-200 hover:bg-green-100 rounded-xl transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>{t("nav.installFull")}</span>
                </button>
              )}

              <div className="h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />

              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/login"
                  prefetch={false}
                  onTouchStart={warm("/login")}
                  onClick={closeMenu}
                >
                  <button className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-medium text-gray-700 bg-white border border-gray-200 hover:border-green-300 hover:text-green-700 rounded-xl transition-colors">
                    <LogIn className="w-4 h-4" />
                    {t("nav.login")}
                  </button>
                </Link>

                <Link
                  href="/register"
                  prefetch={false}
                  onTouchStart={warm("/register")}
                  onClick={closeMenu}
                >
                  <button className="w-full flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-white bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 rounded-xl shadow-md shadow-green-600/25 transition-all">
                    {t("nav.register")}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </Link>
              </div>
            </div>
          </div>
        </>
      )}
    </header>
  );
}
