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
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { PendingIcon } from "@/components/citizen/PendingIcon";
import {
  LayoutDashboard,
  FilePlus,
  FileText,
  MessageSquare,
  Bell,
  Hospital,
  Phone,
  FileWarning,
  User,
  LogOut,
  MessagesSquare,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useT } from "@/lib/i18n/client";
import type { Translator } from "@/lib/i18n/translate";

const buildNavGroups = (t: Translator) => [
  {
    title: t("cnav.group.main"),
    items: [
      { label: t("cnav.dashboard"), href: "/dashboard", icon: LayoutDashboard },
      { label: t("cnav.report"), href: "/report/new", icon: FilePlus },
      { label: t("cnav.myReports"), href: "/report/history", icon: FileText },
    ],
  },
  {
    title: t("cnav.group.support"),
    items: [
      { label: t("cnav.chatbot"), href: "/chatbot", icon: MessageSquare },
      { label: t("cnav.contact"), href: "/chat", icon: MessagesSquare },
      { label: t("cnav.notifications"), href: "/notifications", icon: Bell },
    ],
  },
  {
    title: t("cnav.group.services"),
    items: [
      {
        label: t("cnav.hospitals"),
        href: "/services/hospitals",
        icon: Hospital,
      },
      { label: t("cnav.emergency"), href: "/services/emergency", icon: Phone },
      {
        label: t("cnav.complaints"),
        href: "/services/complaints",
        icon: FileWarning,
      },
    ],
  },
];

export function Sidebar() {
  const t = useT();
  const navGroups = buildNavGroups(t);
  const pathname = usePathname();
  const router = useRouter();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  async function handleLogout() {
    setLoggingOut(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signOut();

    if (error) {
      console.error("Logout error:", error.message);
      setLoggingOut(false);
      return;
    }

    router.push("/login");
    router.refresh();
  }

  return (
    <>
      <aside className="hidden md:flex flex-col w-64 h-screen bg-white border-r border-gray-100 fixed left-0 top-0 z-30">
        {/* Logo */}
        <div className="h-16 px-6 flex items-center border-b border-gray-100 shrink-0">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-md overflow-hidden shrink-0">
              <Image
                src="/logo.png"
                alt="CGCP Logo"
                width={36}
                height={36}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <p className="font-semibold text-gray-900 text-sm leading-none">
                CGCP
              </p>
              <p className="text-xs text-gray-500 mt-1">{t("nav.portal")}</p>
            </div>
          </Link>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-5 overflow-y-auto">
          {navGroups.map((group) => (
            <div key={group.title}>
              <p className="px-3 mb-1.5 text-xs font-semibold text-gray-400">
                {group.title}
              </p>
              <div className="space-y-0.5">
                {group.items.map((item) => {
                  const active =
                    pathname === item.href ||
                    pathname.startsWith(item.href + "/");
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-[15px] font-medium transition-all",
                        active
                          ? "bg-green-50 text-green-700 before:absolute before:left-0 before:top-2 before:bottom-2 before:w-1 before:rounded-r before:bg-green-600"
                          : "text-gray-700 hover:bg-gray-50 hover:text-gray-900",
                      )}
                    >
                      <PendingIcon
                        icon={item.icon}
                        className={cn(
                          "w-[18px] h-[18px] shrink-0",
                          active ? "text-green-600" : "text-gray-400",
                        )}
                      />
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {/* Bottom */}
        <div className="px-3 py-4 border-t border-gray-100 space-y-0.5 shrink-0">
          <Link
            href="/profile"
            className={cn(
              "flex items-center gap-3 px-3 py-2.5 rounded-lg text-[15px] font-medium transition-all",
              pathname === "/profile"
                ? "bg-green-50 text-green-700"
                : "text-gray-700 hover:bg-gray-50 hover:text-gray-900",
            )}
          >
            <PendingIcon
              icon={User}
              className={cn(
                "w-[18px] h-[18px] shrink-0",
                pathname === "/profile" ? "text-green-600" : "text-gray-400",
              )}
            />
            {t("cnav.profile")}
          </Link>
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[15px] font-medium text-gray-700 hover:bg-red-50 hover:text-red-600 transition-all"
          >
            <LogOut className="w-[18px] h-[18px] shrink-0 text-gray-400" />
            {t("cnav.logout")}
          </button>
        </div>
      </aside>

      <AlertDialog open={showLogoutConfirm} onOpenChange={setShowLogoutConfirm}>
        <AlertDialogContent className="w-[calc(100vw-2rem)] max-w-[340px] sm:max-w-sm bg-white p-0 gap-0 overflow-hidden rounded-2xl border-0 shadow-2xl">
          <div className="px-6 pt-6 pb-2">
            <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-4">
              <LogOut className="w-5 h-5 text-red-600" strokeWidth={2} />
            </div>
            <AlertDialogHeader className="items-start text-left space-y-1.5">
              <AlertDialogTitle className="text-lg font-semibold text-gray-900">
                {t("logout.title")}
              </AlertDialogTitle>
              <AlertDialogDescription className="text-sm text-gray-500 leading-relaxed">
                {t("logout.desc")}
              </AlertDialogDescription>
            </AlertDialogHeader>
          </div>

          <AlertDialogFooter className="flex-row gap-3 px-6 py-5 mt-2 mb-0 border-t border-gray-100 bg-gray-50/50 sm:justify-end">
            {" "}
            <AlertDialogCancel
              disabled={loggingOut}
              className="flex-1 sm:flex-none mt-0 border-gray-200 text-gray-700 font-medium hover:bg-gray-100 hover:text-gray-900"
            >
              {t("logout.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex-1 sm:flex-none bg-red-600 hover:bg-red-700 font-medium text-white shadow-sm"
            >
              {loggingOut ? (
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  {t("logout.loading")}
                </span>
              ) : (
                t("cnav.logout")
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
