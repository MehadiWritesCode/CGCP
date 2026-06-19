"use client";

import Link from "next/link";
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

const items = [
  { label: "হোম", href: "/dashboard", icon: LayoutDashboard },
  { label: "রিপোর্ট", href: "/report/history", icon: FileText },
  { label: "নতুন", href: "/report/new", icon: FilePlus },
  { label: "চ্যাট", href: "/chatbot", icon: MessageSquare },
  { label: "বিজ্ঞপ্তি", href: "/notifications", icon: Bell },
  { label: "হাসপাতাল", href: "/services/hospitals", icon: Hospital },
  { label: "জরুরি", href: "/services/emergency", icon: Phone },
  { label: "অভিযোগ", href: "/services/complaints", icon: FileWarning },
  { label: "প্রোফাইল", href: "/profile", icon: User },
];

function NavItem({
  item,
  active,
}: {
  item: (typeof items)[0];
  active: boolean;
}) {
  return (
    <Link
      href={item.href}
      className={cn(
        "flex flex-col items-center gap-1 py-1 px-1 rounded-xl transition-all duration-150 active:scale-90",
        active ? "bg-green-50" : "bg-transparent",
      )}
      style={{ minWidth: 56 }}
    >
      <item.icon
        className={cn(
          "w-5 h-5 transition-colors duration-150",
          active ? "text-green-700" : "text-gray-400",
        )}
      />
      <span
        className={cn(
          "text-[11px] leading-tight transition-colors duration-150 whitespace-nowrap",
          active ? "text-green-700 font-semibold" : "text-gray-400",
        )}
      >
        {item.label}
      </span>
    </Link>
  );
}

export function BottomNav() {
  const pathname = usePathname();
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/login");
  }

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-100 pb-safe">
      <div
        className="flex items-center px-2 py-1.5 overflow-x-auto gap-1"
        style={{
          msOverflowStyle: "none",
          scrollbarWidth: "none",
          WebkitOverflowScrolling: "touch",
        }}
      >
        {items.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(item.href + "/");
          return (
            <div
              key={item.href}
              className="flex justify-center shrink-0"
              style={{ flex: "0 0 calc(20% - 4px)" }}
            >
              <NavItem item={item} active={active} />
            </div>
          );
        })}

        {/* Logout — separate button, not a nav link */}
        <div
          className="flex justify-center shrink-0"
          style={{ flex: "0 0 calc(20% - 4px)" }}
        >
          <button
            onClick={handleLogout}
            className="flex flex-col items-center gap-1 py-1 px-1 rounded-xl transition-all duration-150 active:scale-90 bg-transparent"
            style={{ minWidth: 56 }}
          >
            <LogOut className="w-5 h-5 text-gray-400" />
            <span className="text-[11px] leading-tight text-gray-400 whitespace-nowrap">
              লগআউট
            </span>
          </button>
        </div>
      </div>

      {/* Right fade hint */}
      <div
        className="pointer-events-none absolute right-0 top-0 bottom-0 w-8"
        style={{
          background: "linear-gradient(to left, white 30%, transparent)",
        }}
      />
    </nav>
  );
}
