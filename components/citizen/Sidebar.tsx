"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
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
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

const navItems = [
  { label: "ড্যাশবোর্ড", href: "/dashboard", icon: LayoutDashboard },
  { label: "রিপোর্ট করুন", href: "/report/new", icon: FilePlus },
  { label: "আমার রিপোর্ট", href: "/report/history", icon: FileText },
  { label: "AI চ্যাটবট", href: "/chatbot", icon: MessageSquare },
  { label: "বিজ্ঞপ্তি", href: "/notifications", icon: Bell },
  { label: "হাসপাতাল", href: "/services/hospitals", icon: Hospital },
  { label: "জরুরি সেবা", href: "/services/emergency", icon: Phone },
  { label: "অভিযোগ", href: "/services/complaints", icon: FileWarning },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <aside className="hidden md:flex flex-col w-64 min-h-screen bg-white border-r border-gray-100 fixed left-0 top-0 z-30">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-gray-100">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-md overflow-hidden shrink-0">
            <Image
              src="/logo.png"
              alt="CGCP Logo"
              width={32}
              height={32}
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm leading-none">
              CGCP
            </p>
            <p className="text-xs text-gray-400 mt-0.5">নাগরিক পোর্টাল</p>
          </div>
        </Link>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all",
                active
                  ? "bg-green-50 text-green-700 font-medium"
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
              )}
            >
              <item.icon
                className={cn(
                  "w-4 h-4 shrink-0",
                  active ? "text-green-600" : "text-gray-400",
                )}
              />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Bottom */}
      <div className="px-3 py-4 border-t border-gray-100 space-y-0.5">
        <Link
          href="/profile"
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all",
            pathname === "/profile"
              ? "bg-green-50 text-green-700 font-medium"
              : "text-gray-600 hover:bg-gray-50 hover:text-gray-900",
          )}
        >
          <User className="w-4 h-4 shrink-0 text-gray-400" />
          প্রোফাইল
        </Link>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-gray-600 hover:bg-red-50 hover:text-red-600 transition-all"
        >
          <LogOut className="w-4 h-4 shrink-0 text-gray-400" />
          লগআউট
        </button>
      </div>
    </aside>
  );
}
