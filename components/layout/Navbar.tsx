import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Bot } from "lucide-react";

export default function Navbar() {
  return (
    <header className="bg-white border-b border-gray-100 fixed top-0 left-0 right-0 z-50">
      <nav className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 rounded-md overflow-hidden shrink-0">
            <Image
              src="/logo.png"
              alt="CGCP Logo"
              width={28}
              height={28}
              className="w-full h-full object-cover"
            />
          </div>
          <span className="font-bold text-gray-900 text-sm tracking-wide">
            CGCP
          </span>
          <span className="hidden sm:inline text-xs text-gray-400 ml-1">
            নাগরিক পোর্টাল
          </span>
        </Link>

        <div className="flex items-center gap-1.5">
          <Link href="/chatbot" className="hidden sm:block">
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-600 text-xs h-8 px-3 gap-1.5"
            >
              <Bot className="w-3.5 h-3.5" />
              AI সহায়তা
            </Button>
          </Link>
          <Link href="/login">
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-600 text-xs h-8 px-3"
            >
              প্রবেশ করুন
            </Button>
          </Link>
          <Link href="/register">
            <Button
              size="sm"
              className="bg-green-600 hover:bg-green-700 text-white text-xs h-8 px-4"
            >
              নিবন্ধন
            </Button>
          </Link>
        </div>
      </nav>
    </header>
  );
}
