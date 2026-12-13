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

// Shown by the Service Worker when a page is requested while the device is
// offline and that page is not in the cache. It is precached at build time
// (see next.config.ts + app/sw.ts), so it must be fully static: no cookies,
// no Supabase calls, no auth.
import type { Metadata } from "next";
import { WifiOff } from "lucide-react";
import { RetryButton } from "./RetryButton";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "অফলাইন — CGCP",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50 items-center justify-center px-6 text-center">
      <div className="w-20 h-20 rounded-2xl bg-green-50 flex items-center justify-center mb-6">
        <WifiOff className="w-10 h-10 text-green-600" />
      </div>

      <h1 className="text-2xl font-bold text-gray-900 mb-2">
        ইন্টারনেট সংযোগ নেই
      </h1>
      <p className="text-gray-500 text-sm leading-relaxed max-w-xs mb-8">
        আপনার ডিভাইস এখন অফলাইনে আছে। সংযোগ ফিরে এলে আবার চেষ্টা করুন। আপনার
        আগে জমা দেওয়া রিপোর্ট সুরক্ষিত আছে।
      </p>

      <div className="w-full max-w-xs">
        <RetryButton />
      </div>

      <p className="mt-10 text-xs text-gray-300 font-mono">OFFLINE</p>
    </div>
  );
}
