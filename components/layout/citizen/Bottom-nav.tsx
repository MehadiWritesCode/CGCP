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
} from "lucide-react";

const items = [
  { label: "হোম", href: "/dashboard", icon: LayoutDashboard },
  { label: "রিপোর্ট", href: "/report/history", icon: FileText },
  { label: "নতুন", href: "/report/new", icon: FilePlus },
  { label: "চ্যাট", href: "/chatbot", icon: MessageSquare },
  { label: "বিজ্ঞপ্তি", href: "/notifications", icon: Bell },
  { label: "হাসপাতাল", href: "/services/hospitals", icon: Hospital },
  { label: "জরুরি", href: "/services/emergency", icon: Phone },
  { label: "অভিযোগ", href: "/services/complaints", icon: FileWarning },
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
      className="flex flex-col items-center gap-1 py-1 relative"
      style={{ minWidth: 60 }}
    >
      <span
        className={cn(
          "absolute top-0 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-green-600 transition-opacity duration-200",
          active ? "opacity-100" : "opacity-0",
        )}
      />
      <item.icon
        className={cn(
          "w-5 h-5 transition-colors duration-200",
          active ? "text-green-700" : "text-gray-400",
        )}
      />
      <span
        className={cn(
          "text-xs transition-colors duration-200 whitespace-nowrap",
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

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-100 pb-safe">
      {/* Scroll container — full width, scrollable */}
      <div
        className="flex items-center py-2 overflow-x-auto"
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
            // Each item takes equal share of screen width for first 5, rest scroll
            <div
              key={item.href}
              style={{ flex: "0 0 20%", maxWidth: "20%" }}
              className="flex justify-center"
            >
              <NavItem item={item} active={active} />
            </div>
          );
        })}
      </div>

      {/* Fade hint on right edge — shows more content is scrollable */}
      <div
        className="pointer-events-none absolute right-0 top-0 bottom-0 w-10"
        style={{
          background: "linear-gradient(to left, white 30%, transparent)",
        }}
      />
    </nav>
  );
}
