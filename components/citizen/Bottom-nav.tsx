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

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/utils";
import { PendingIcon } from "@/components/citizen/PendingIcon";
import {
  LayoutDashboard,
  FileText,
  MessageSquare,
  MessagesSquare,
  Bell,
  Hospital,
  Phone,
  FileWarning,
  User,
  LogOut,
  MoreHorizontal,
  Plus,
  Globe,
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
import {
  BottomSheet,
  BottomSheetContent,
  BottomSheetHeader,
  BottomSheetTitle,
  BottomSheetTrigger,
} from "./BottomSheet";
import { useT } from "@/lib/i18n/client";
import type { Translator } from "@/lib/i18n/translate";

const buildContactItems = (t: Translator) => [
  {
    label: t("cnav.chatbot"),
    desc: t("bottom.chatbotDesc"),
    href: "/chatbot",
    icon: MessageSquare,
  },
  {
    label: t("bottom.deptChat"),
    desc: t("bottom.deptChatDesc"),
    href: "/chat",
    icon: MessagesSquare,
  },
];

// Everything lower-frequency lives behind so the bar never overflows
const buildMoreItems = (t: Translator) => [
  { label: t("bottom.homepage"), href: "/", icon: Globe },
  { label: t("cnav.notifications"), href: "/notifications", icon: Bell },
  { label: t("cnav.hospitals"), href: "/services/hospitals", icon: Hospital },
  { label: t("cnav.emergency"), href: "/services/emergency", icon: Phone },
  {
    label: t("cnav.complaints"),
    href: "/services/complaints",
    icon: FileWarning,
  },
  { label: t("cnav.profile"), href: "/profile", icon: User },
];

function NavLink({
  href,
  label,
  icon: Icon,
  active,
}: {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  active: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex flex-col items-center gap-1 py-1.5 rounded-xl transition-[transform,background-color] duration-150 active:scale-90 touch-manipulation",
        active ? "bg-green-50" : "bg-transparent",
      )}
    >
      <PendingIcon
        icon={Icon}
        className={cn(
          "w-5 h-5 transition-colors duration-150",
          active ? "text-green-700" : "text-gray-400",
        )}
      />
      <span
        className={cn(
          "text-[11px] leading-tight transition-colors duration-150",
          active ? "text-green-700 font-semibold" : "text-gray-400",
        )}
      >
        {label}
      </span>
    </Link>
  );
}

const NavSheetTrigger = React.forwardRef<
  HTMLButtonElement,
  { label: string; icon: typeof LayoutDashboard; active: boolean }
>(({ label, icon: Icon, active, ...props }, ref) => {
  return (
    <button
      ref={ref}
      {...props}
      className={cn(
        "flex flex-col items-center gap-1 py-1.5 w-full rounded-xl transition-[transform,background-color] duration-150 active:scale-90 outline-none touch-manipulation",
        active ? "bg-green-50" : "bg-transparent",
      )}
    >
      <Icon
        className={cn(
          "w-5 h-5 transition-colors duration-150",
          active ? "text-green-700" : "text-gray-400",
        )}
      />
      <span
        className={cn(
          "text-[11px] leading-tight transition-colors duration-150",
          active ? "text-green-700 font-semibold" : "text-gray-400",
        )}
      >
        {label}
      </span>
    </button>
  );
});
NavSheetTrigger.displayName = "NavSheetTrigger";

function SheetRow({
  href,
  label,
  desc,
  icon: Icon,
  active,
  onNavigate,
}: {
  href: string;
  label: string;
  desc?: string;
  icon: typeof LayoutDashboard;
  active: boolean;
  onNavigate: () => void;
}) {
  const router = useRouter();
  return (
    <Link
      href={href}
      // Sheet rows mount all at once when the sheet opens. Letting <Link>
      // auto-prefetch every row at that moment blocks the main thread and
      // makes the open animation stutter, so prefetch only when tapped.
      prefetch={false}
      onTouchStart={() => router.prefetch(href)}
      onPointerEnter={() => router.prefetch(href)}
      onClick={onNavigate}
      className={cn(
        "flex items-center gap-3 px-5 py-3.5 active:bg-gray-50 transition-colors touch-manipulation",
        active && "bg-green-50",
      )}
    >
      <span
        className={cn(
          "flex items-center justify-center w-9 h-9 rounded-full shrink-0",
          active ? "bg-green-100" : "bg-gray-100",
        )}
      >
        <PendingIcon
          icon={Icon}
          className={cn(
            "w-4.5 h-4.5",
            active ? "text-green-700" : "text-gray-500",
          )}
        />
      </span>
      <span className="flex flex-col min-w-0">
        <span
          className={cn(
            "text-sm",
            active
              ? "text-green-700 font-semibold"
              : "text-gray-900 font-medium",
          )}
        >
          {label}
        </span>
        {desc && <span className="text-xs text-gray-400 truncate">{desc}</span>}
      </span>
    </Link>
  );
}

export function BottomNav() {
  const t = useT();
  const contactItems = buildContactItems(t);
  const moreItems = buildMoreItems(t);
  const pathname = usePathname();
  const router = useRouter();
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const isActive = (href: string) =>
    pathname === href || pathname.startsWith(href + "/");

  const contactActive = contactItems.some((i) => isActive(i.href));
  const moreActive = moreItems.some((i) => isActive(i.href));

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
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-100"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <div className="h-16 grid grid-cols-5 items-center px-1">
          <NavLink
            href="/dashboard"
            label={t("bottom.home")}
            icon={LayoutDashboard}
            active={isActive("/dashboard")}
          />
          <NavLink
            href="/report/history"
            label={t("bottom.reports")}
            icon={FileText}
            active={isActive("/report/history")}
          />

          {/* নতুন — raised, primary action */}
          <Link href="/report/new" className="flex flex-col items-center">
            <span
              className={cn(
                "flex items-center justify-center w-11 h-11 rounded-full -mt-5 shadow-md shadow-green-600/30 transition-transform active:scale-90",
                isActive("/report/new") ? "bg-green-700" : "bg-green-600",
              )}
            >
              <Plus className="w-6 h-6 text-white" strokeWidth={2.5} />
            </span>
            <span className="text-[11px] leading-tight mt-1 text-gray-400">
              {t("bottom.new")}
            </span>
          </Link>

          {/* যোগাযোগ — চ্যাট + চ্যাটবট, one slot, opens as a bottom sheet */}
          <BottomSheet open={contactOpen} onOpenChange={setContactOpen}>
            <BottomSheetTrigger asChild>
              <NavSheetTrigger
                label={t("cnav.contact")}
                icon={MessagesSquare}
                active={contactActive}
              />
            </BottomSheetTrigger>
            <BottomSheetContent>
              <BottomSheetHeader>
                <BottomSheetTitle>{t("cnav.contact")}</BottomSheetTitle>
              </BottomSheetHeader>
              <div className="overflow-y-auto divide-y divide-gray-50">
                {contactItems.map((item) => (
                  <SheetRow
                    key={item.href}
                    {...item}
                    active={isActive(item.href)}
                    onNavigate={() => setContactOpen(false)}
                  />
                ))}
              </div>
            </BottomSheetContent>
          </BottomSheet>

          {/* আরও — বিজ্ঞপ্তি, হাসপাতাল, জরুরি, অভিযোগ, প্রোফাইল, লগআউট */}
          <BottomSheet open={moreOpen} onOpenChange={setMoreOpen}>
            <BottomSheetTrigger asChild>
              <NavSheetTrigger
                label={t("bottom.more")}
                icon={MoreHorizontal}
                active={moreActive}
              />
            </BottomSheetTrigger>
            <BottomSheetContent>
              <BottomSheetHeader>
                <BottomSheetTitle>{t("bottom.more")}</BottomSheetTitle>
              </BottomSheetHeader>
              <div className="overflow-y-auto divide-y divide-gray-50">
                {moreItems.map((item) => (
                  <SheetRow
                    key={item.href}
                    {...item}
                    active={isActive(item.href)}
                    onNavigate={() => setMoreOpen(false)}
                  />
                ))}
                <button
                  onClick={() => {
                    setMoreOpen(false);
                    setShowLogoutConfirm(true);
                  }}
                  className="w-full flex items-center gap-3 px-5 py-3.5 active:bg-red-50 transition-colors text-left"
                >
                  <span className="flex items-center justify-center w-9 h-9 rounded-full bg-red-50 shrink-0">
                    <LogOut className="w-4.5 h-4.5 text-red-600" />
                  </span>
                  <span className="text-sm font-medium text-red-600">
                    {t("cnav.logout")}
                  </span>
                </button>
              </div>
            </BottomSheetContent>
          </BottomSheet>
        </div>
      </nav>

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
