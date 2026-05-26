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
} from "lucide-react";

const items = [
  { label: "হোম", href: "/dashboard", icon: LayoutDashboard },
  { label: "রিপোর্ট", href: "/report/history", icon: FileText },
  { label: "নতুন", href: "/report/new", icon: FilePlus, primary: true },
  { label: "চ্যাট", href: "/chatbot", icon: MessageSquare },
  { label: "বিজ্ঞপ্তি", href: "/notifications", icon: Bell },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-100 px-2 pb-safe">
      <div className="flex items-center justify-around py-2">
        {items.map((item) => {
          const active = pathname === item.href;
          if (item.primary) {
            return (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center -mt-5"
              >
                <div className="w-12 h-12 rounded-full bg-green-600 flex items-center justify-center shadow-lg shadow-green-200">
                  <item.icon className="w-5 h-5 text-white" />
                </div>
                <span className="text-xs text-green-600 font-medium mt-1">
                  {item.label}
                </span>
              </Link>
            );
          }
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center gap-1 px-3 py-1"
            >
              <item.icon
                className={cn(
                  "w-5 h-5",
                  active ? "text-green-600" : "text-gray-400",
                )}
              />
              <span
                className={cn(
                  "text-xs",
                  active ? "text-green-600 font-medium" : "text-gray-400",
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
