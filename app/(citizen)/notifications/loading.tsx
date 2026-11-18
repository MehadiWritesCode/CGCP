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

// app/(citizen)/notifications/loading.tsx

function Shimmer({ className }: { className?: string }) {
  return (
    <div
      className={`bg-gray-100 rounded-lg animate-pulse ${className ?? ""}`}
    />
  );
}

function TopbarSkeleton() {
  return (
    <header className="sticky top-0 z-20 bg-white border-b border-gray-100 px-4 md:px-6 py-3.5 flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Shimmer className="w-7 h-7 rounded-md md:hidden" />
        <Shimmer className="w-20 h-5" />
      </div>
      <div className="flex items-center gap-2">
        <Shimmer className="w-9 h-9 rounded-lg" />
        <Shimmer className="w-8 h-8 rounded-full" />
      </div>
    </header>
  );
}

function NotificationItemSkeleton({ wide }: { wide?: boolean }) {
  return (
    <div className="flex items-start gap-3 px-4 py-4">
      <Shimmer className="w-9 h-9 rounded-full shrink-0" />
      <div className="flex-1 min-w-0 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <Shimmer className={`h-4 ${wide ? "w-3/4" : "w-1/2"}`} />
          <Shimmer className="w-2 h-2 rounded-full shrink-0 mt-1.5" />
        </div>
        <Shimmer className="w-full h-3" />
        <Shimmer className="w-2/3 h-3" />
        <Shimmer className="w-16 h-3" />
      </div>
    </div>
  );
}

const widths = [true, false, true, false, true, false, true];

export default function NotificationsLoading() {
  return (
    <div className="flex flex-col min-h-screen pb-20 md:pb-0">
      <TopbarSkeleton />
      <main className="flex-1 px-4 md:px-6 py-6 max-w-2xl w-full mx-auto space-y-4">
        {/* Header row */}
        <div className="flex items-center justify-between">
          <div className="space-y-2">
            <Shimmer className="w-24 h-5" />
            <Shimmer className="w-32 h-3" />
          </div>
          <Shimmer className="w-32 h-8 rounded-lg" />
        </div>

        {/* List */}
        <div className="bg-white rounded-xl border border-gray-100 divide-y divide-gray-50">
          {widths.map((wide, i) => (
            <NotificationItemSkeleton key={i} wide={wide} />
          ))}
        </div>
      </main>
    </div>
  );
}
