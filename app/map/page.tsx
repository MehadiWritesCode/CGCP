"use client";

import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";

const CGCPMap = dynamic(() => import("@/components/layout/map/CgcpMap"), {
  ssr: false,
});

export default function MapPage() {
  return (
    <div className="flex flex-col h-screen overflow-hidden bg-white">
      {/* Minimal top bar */}
      <header className="flex items-center justify-between px-4 h-12 border-b border-gray-100 bg-white z-50 flex-shrink-0">
        <Link
          href="/"
          className="flex items-center gap-2 text-sm font-semibold text-gray-800"
        >
          <Image
            src="/logo.png"
            alt="CGCP Logo"
            width={28}
            height={28}
            className="rounded-full"
          />
          CGCP
        </Link>

        <span className="text-xs text-gray-400 hidden sm:block">
          নাগরিক-সরকার সংযোগ প্ল্যাটফর্ম
        </span>

        <div className="flex items-center gap-2">
          <Link
            href="/report/new"
            className="text-xs bg-green-600 text-white px-3 py-1.5 rounded-full font-medium hover:bg-green-700 transition-colors"
          >
            + রিপোর্ট করুন
          </Link>
          <Link
            href="/"
            className="text-xs text-gray-500 hover:text-gray-800 transition-colors px-2"
          >
            ← হোম
          </Link>
        </div>
      </header>

      {/* Full screen map */}
      <main className="flex-1 overflow-hidden">
        <CGCPMap fullScreen />
      </main>
    </div>
  );
}
