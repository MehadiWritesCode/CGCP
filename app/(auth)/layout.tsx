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
import { ShieldCheck, MapPin, Eye, ArrowLeft } from "lucide-react";

const points = [
  { icon: ShieldCheck, text: "AI দিয়ে যাচাইকৃত রিপোর্ট" },
  { icon: MapPin, text: "লাইভ স্ট্যাটাস ট্র্যাকিং" },
  { icon: Eye, text: "সম্পূর্ণ স্বচ্ছতা ও জবাবদিহিতা" },
];

function Brand({ className = "" }: { className?: string }) {
  return (
    <Link href="/" className={`flex items-center gap-2 ${className}`}>
      <div className="w-8 h-8 rounded-md overflow-hidden">
        <Image
          src="/logo.png"
          alt="CGCP Logo"
          width={32}
          height={32}
          className="w-full h-full object-cover"
        />
      </div>
      <span className="font-semibold tracking-wide">CGCP</span>
    </Link>
  );
}

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-white lg:grid lg:grid-cols-[1.05fr_1fr]">
      {/* Left: framed image panel (desktop only) */}
      <aside className="hidden lg:block p-4">
        <div className="sticky top-4 h-[calc(100vh-2rem)] overflow-hidden rounded-3xl bg-green-50 shadow-xl shadow-green-900/10">
          <Image
            src="/images/auth-bg.jpg"
            alt=""
            fill
            priority
            sizes="52vw"
            className="object-cover object-[35%_center]"
          />

          {/* Top shade for the logo */}
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/30 to-transparent" />

          {/* Bottom shade for the text */}
          <div className="absolute inset-x-0 bottom-0 h-3/5 bg-gradient-to-t from-green-950/85 via-green-900/50 to-transparent" />

          {/* Logo pill (top-left) */}
          <div className="absolute left-6 top-6">
            <Brand className="rounded-full bg-white/90 backdrop-blur px-3 py-1.5 text-gray-800 shadow-sm" />
          </div>

          {/* Slogan + glass feature box (bottom) */}
          <div className="absolute inset-x-0 bottom-0 p-8 xl:p-10 text-white">
            <h2 className="text-3xl xl:text-4xl font-bold leading-snug mb-3">
              নাগরিক ও সরকারের মধ্যে
              <br />
              সেতুবন্ধন
            </h2>
            <p className="text-green-50/90 text-sm leading-relaxed mb-6 max-w-md">
              আপনার এলাকার সমস্যা সরাসরি কর্তৃপক্ষের কাছে পৌঁছে দিন এবং সমাধানের
              প্রতিটি ধাপ নিজে দেখুন।
            </p>

            <div className="rounded-2xl bg-white/10 border border-white/20 backdrop-blur-md p-4">
              <ul className="grid gap-3">
                {points.map(({ icon: Icon, text }) => (
                  <li key={text} className="flex items-center gap-3 text-sm">
                    <span className="w-8 h-8 rounded-lg bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-white" />
                    </span>
                    {text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </aside>

      {/* Right: form area */}
      <div className="relative flex min-h-screen flex-col overflow-hidden bg-white sm:bg-gray-50 lg:bg-white">
        {/* Soft decorative glows (desktop only) */}
        <div className="pointer-events-none absolute -right-24 -top-24 hidden lg:block w-96 h-96 rounded-full bg-green-100/70 blur-3xl" />
        <div className="pointer-events-none absolute -left-20 bottom-10 hidden lg:block w-72 h-72 rounded-full bg-emerald-50 blur-3xl" />

        {/* Navbar */}
        <nav className="relative z-10 bg-white border-b border-gray-100 px-4 sm:px-6 lg:px-10 py-4 sticky top-0 lg:static lg:bg-transparent lg:border-transparent">
          <div className="flex items-center justify-between lg:justify-end">
            {/* Logo only on mobile/tablet (desktop shows it on the image) */}
            <Brand className="lg:hidden text-gray-800" />
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-4 py-1.5 text-sm text-gray-600 hover:border-green-300 hover:text-green-700 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              হোমপেজে ফিরুন
            </Link>
          </div>
        </nav>

        {/* Page content */}
        <main className="relative z-10 flex-1 flex items-start sm:items-center justify-center px-0 sm:px-6 py-0 sm:py-10">
          {children}
        </main>

        {/* Footer */}
        <footer className="relative z-10 text-center text-xs text-gray-400 py-4 border-t border-gray-100 lg:border-transparent">
          © ২০২৬ CGCP — নাগরিক সরকার সংযোগ প্ল্যাটফর্ম
        </footer>
      </div>
    </div>
  );
}
