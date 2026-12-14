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
import { OfflineContent } from "./OfflineContent";

export const dynamic = "force-static";

export const metadata: Metadata = {
  title: "Offline — CGCP",
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50 items-center justify-center px-6 text-center">
      <OfflineContent />
      <p className="mt-10 text-xs text-gray-300 font-mono">OFFLINE</p>
    </div>
  );
}
