"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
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
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-white border-t border-gray-100"
        style={{ paddingBottom: "env(safe-area-inset-bottom, 0px)" }}
      >
        <div
          className="h-16 flex items-center px-2 overflow-x-auto gap-1"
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
              onClick={() => setShowLogoutConfirm(true)}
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

      <AlertDialog open={showLogoutConfirm} onOpenChange={setShowLogoutConfirm}>
        <AlertDialogContent className="w-[calc(100vw-2rem)] max-w-[340px] sm:max-w-sm bg-white p-0 gap-0 overflow-hidden rounded-2xl border-0 shadow-2xl">
          <div className="px-6 pt-6 pb-2">
            <div className="w-12 h-12 rounded-full bg-red-50 flex items-center justify-center mb-4">
              <LogOut className="w-5 h-5 text-red-600" strokeWidth={2} />
            </div>
            <AlertDialogHeader className="items-start text-left space-y-1.5">
              <AlertDialogTitle className="text-lg font-semibold text-gray-900">
                আপনি কি লগআউট করতে চান?
              </AlertDialogTitle>
              <AlertDialogDescription className="text-sm text-gray-500 leading-relaxed">
                লগআউট করলে আপনাকে আবার লগইন করতে হবে।
              </AlertDialogDescription>
            </AlertDialogHeader>
          </div>

          <AlertDialogFooter className="flex-row gap-3 px-6 py-5 mt-2 mb-0 border-t border-gray-100 bg-gray-50/50 sm:justify-end">
            {" "}
            <AlertDialogCancel
              disabled={loggingOut}
              className="flex-1 sm:flex-none mt-0 border-gray-200 text-gray-700 font-medium hover:bg-gray-100 hover:text-gray-900"
            >
              বাতিল
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleLogout}
              disabled={loggingOut}
              className="flex-1 sm:flex-none bg-red-600 hover:bg-red-700 font-medium text-white shadow-sm"
            >
              {loggingOut ? (
                <span className="flex items-center gap-2">
                  <span className="w-3.5 h-3.5 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  লগআউট হচ্ছে...
                </span>
              ) : (
                "লগআউট"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
