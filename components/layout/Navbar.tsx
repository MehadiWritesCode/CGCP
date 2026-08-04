"use client";

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Bot, Download, LogIn, UserPlus, Menu, X } from "lucide-react";
import { useInstallPrompt } from "@/app/hooks/useInstallPrompt";
import { useState } from "react";

export default function Navbar() {
  const { canInstall, handleInstall } = useInstallPrompt();
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => setIsOpen(!isOpen);
  const closeMenu = () => setIsOpen(false);

  return (
    <header className="bg-white border-b border-gray-200 fixed top-0 left-0 right-0 z-50 backdrop-blur-sm bg-white/95">
      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Logo Section */}
        <Link
          href="/"
          className="flex items-center gap-2 sm:gap-3 shrink-0 hover:opacity-80 transition-opacity"
        >
          <div className="w-8 sm:w-9 h-8 sm:h-9 rounded-lg overflow-hidden shrink-0 bg-gradient-to-br from-green-600 to-green-700 flex items-center justify-center">
            <Image
              src="/logo.png"
              alt="CGCP Logo"
              width={36}
              height={36}
              className="w-full h-full object-cover"
              priority
            />
          </div>
          <div className="flex flex-col gap-0">
            <span className="font-bold text-gray-900 text-sm tracking-tight">
              CGCP
            </span>
            <span className="hidden sm:block text-xs text-gray-500 font-medium">
              নাগরিক পোর্টাল
            </span>
          </div>
        </Link>

        {/* Desktop Menu */}
        <div className="hidden sm:flex items-center gap-2">
          <Link href="/chatbot">
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-700 hover:text-gray-900 hover:bg-gray-100 text-xs h-9 px-3 gap-2 transition-colors"
            >
              <Bot className="w-4 h-4" />
              <span className="font-medium">সহায়তা</span>
            </Button>
          </Link>

          {canInstall && (
            <button
              onClick={handleInstall}
              className="inline-flex items-center gap-2 px-4 h-9 text-xs font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors duration-200 shadow-sm hover:shadow-md"
            >
              <Download className="w-4 h-4" />
              <span>ইনস্টল অ্যাপ</span>
            </button>
          )}

          <div className="w-px h-5 bg-gray-200" />

          <Link href="/login">
            <Button
              variant="ghost"
              size="sm"
              className="text-gray-700 hover:text-gray-900 hover:bg-gray-100 text-xs h-9 px-4 font-medium transition-colors"
            >
              প্রবেশ
            </Button>
          </Link>

          <Link href="/register">
            <Button
              size="sm"
              className="bg-green-600 hover:bg-green-700 text-white text-xs h-9 px-5 font-medium rounded-lg transition-colors duration-200 shadow-sm hover:shadow-md"
            >
              নিবন্ধন
            </Button>
          </Link>
        </div>

        {/* Mobile Hamburger */}
        <button
          onClick={toggleMenu}
          className="sm:hidden flex items-center justify-center w-9 h-9 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
          aria-label="Toggle menu"
        >
          {isOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </nav>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="sm:hidden bg-white border-t border-gray-200 shadow-lg animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="max-w-7xl mx-auto px-4 py-3 space-y-1">
            <Link href="/chatbot" onClick={closeMenu}>
              <button
                className="w-full border-1 border-gray-600 flex items-center justify-centerclear
               gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors"
              >
                <Bot className="w-4 h-4 text-green-600" />
                <span>সহায়তা</span>
              </button>
            </Link>

            {canInstall && (
              <button
                onClick={() => {
                  handleInstall();
                  closeMenu();
                }}
                className="mt-2 w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>অ্যাপ ইনস্টল করুন</span>
              </button>
            )}

            <div className="py-1" />

            <Link href="/login" onClick={closeMenu}>
              <button className="w-full border-1 border-gray-600  flex items-center justify-center px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
                প্রবেশ করুন
              </button>
            </Link>

            <Link href="/register" onClick={closeMenu}>
              <button className=" mt-2 w-full flex items-center justify-center px-4 py-2.5 text-sm font-medium text-white bg-green-600 hover:bg-green-700 rounded-lg transition-colors">
                নিবন্ধন করুন
              </button>
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
