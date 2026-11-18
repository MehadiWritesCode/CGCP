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

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  FileText,
  CheckCircle2,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  BarChart3,
  Clock,
  MessageSquare,
} from "lucide-react";
import Image from "next/image";

export default function DepartmentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    {
      label: "ড্যাশবোর্ড",
      href: "/department/dashboard",
      icon: LayoutDashboard,
      active: pathname === "/department/dashboard",
    },
    {
      label: "নির্ধারিত রিপোর্ট",
      href: "/department/assigned-reports",
      icon: FileText,
      active: pathname.startsWith("/department/assigned-reports"),
    },
    {
      label: "চলমান",
      href: "/department/assigned-reports/in-progress",
      icon: Clock,
      active: pathname === "/department/assigned-reports/in-progress",
    },
    {
      label: "সমাধান হয়েছে",
      href: "/department/resolved",
      icon: CheckCircle2,
      active: pathname === "/department/resolved",
    },
    {
      label: "দল",
      href: "/department/team",
      icon: Users,
      active: pathname === "/department/team",
    },
    {
      label: "চ্যাট",
      href: "/department/chat",
      icon: MessageSquare,
      active: pathname === "/department/chat",
    },
    {
      label: "বিশ্লেষণ",
      href: "/department/analytics",
      icon: BarChart3,
      active: pathname === "/department/analytics",
    },
    {
      label: "প্রোফাইল",
      href: "/department/profile",
      icon: Settings,
      active: pathname === "/department/profile",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile Header */}
      <div className="md:hidden fixed top-0 left-0 right-0 bg-white border-b border-green-200 z-40">
        <div className="flex items-center justify-between px-4 py-3">
          <Link
            href="/department/dashboard"
            className="flex items-center gap-2"
          >
            <div className="w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden">
              <Image
                src="/logo.png"
                alt="CGCP Logo"
                width={32}
                height={32}
                className="object-cover"
              />
            </div>
            <span className="font-semibold text-gray-900">CGCP</span>
          </Link>
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            {sidebarOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div
          className="md:hidden fixed inset-0 bg-black/50 z-30 top-[57px]"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col fixed left-0 top-0 w-64 h-screen bg-white border-r border-green-200">
        {/* Logo */}
        <div className="p-6 border-b border-green-200">
          <Link
            href="/department/dashboard"
            className="flex items-center gap-3"
          >
            <div className="w-7 h-7 rounded-md overflow-hidden">
              <Image
                src="/logo.png"
                alt="CGCP Logo"
                width={28}
                height={28}
                className="w-full h-full object-cover"
              />
            </div>
            <div>
              <div className="font-bold text-gray-900">CGCP</div>
              <div className="text-xs text-gray-500">নাগরিক সেতুবন্ধন</div>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-6 px-4">
          <div className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-200",
                    item.active
                      ? "bg-green-50 text-green-700 font-semibold"
                      : "text-gray-700 hover:bg-gray-50",
                  )}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm">{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        {/* Footer */}
        <div className="border-t border-green-200 p-4">
          <Button
            variant="ghost"
            className="w-full justify-start text-gray-700 hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="w-4 h-4 mr-2" />
            লগ আউট
          </Button>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      <div
        className={cn(
          "md:hidden fixed left-0 top-[57px] w-64 h-[calc(100vh-57px)] bg-white border-r border-green-200 z-30 overflow-y-auto transition-transform duration-300 transform",
          sidebarOpen ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <nav className="py-4 px-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setSidebarOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-2 rounded-lg transition-all duration-200",
                  item.active
                    ? "bg-green-50 text-green-700 font-semibold"
                    : "text-gray-700 hover:bg-gray-50",
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="text-sm">{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-green-200 p-4">
          <Button
            variant="ghost"
            className="w-full justify-start text-gray-700 hover:bg-red-50 hover:text-red-600"
          >
            <LogOut className="w-4 h-4 mr-2" />
            লগ আউট
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <main className="md:ml-64 pt-[57px] md:pt-0 pb-20 md:pb-0 min-h-screen">
        {/* Desktop Topbar */}
        <div className="hidden md:block bg-white border-b border-green-200 sticky top-0 z-20">
          <div className="px-8 py-4 flex items-center justify-between">
            <div className="text-gray-900 font-semibold text-lg">
              নাগরিক সেবা প্রদান সংস্থা
            </div>
            <div className="flex items-center gap-4">
              <div className="text-sm text-gray-600">প্রশাসক</div>
              <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                <span className="text-green-700 font-bold">A</span>
              </div>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="px-4 md:px-8 py-6 md:py-8">{children}</div>
      </main>

      {/* Mobile Bottom Navigation */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-green-200 z-40">
        <div className="flex items-center justify-around h-16 overflow-x-auto">
          {navItems.slice(0, 5).map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center justify-center w-16 h-16 transition-colors",
                  item.active ? "text-green-600" : "text-gray-600",
                )}
              >
                <Icon className="w-5 h-5" />
                <span className="text-xs mt-1 text-center line-clamp-1">
                  {item.label}
                </span>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
