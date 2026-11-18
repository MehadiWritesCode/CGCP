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

// app/(citizen)/dashboard/loading.tsx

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
        <Shimmer className="w-28 h-5" />
      </div>
      <div className="flex items-center gap-2">
        <Shimmer className="w-9 h-9 rounded-lg" />
        <Shimmer className="w-8 h-8 rounded-full" />
      </div>
    </header>
  );
}

function WelcomeSkeleton() {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
      <div className="space-y-2">
        <Shimmer className="w-48 h-7" />
        <Shimmer className="w-32 h-4" />
      </div>
      <Shimmer className="w-full sm:w-40 h-10 rounded-lg" />
    </div>
  );
}

function StatsGridSkeleton() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3 shadow-sm"
        >
          <Shimmer className="w-10 h-10 rounded-lg shrink-0" />
          <div className="space-y-2 flex-1 min-w-0">
            <Shimmer className="w-10 h-6" />
            <Shimmer className="w-16 h-3" />
          </div>
        </div>
      ))}
    </div>
  );
}

function QuickActionsSkeleton() {
  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
      <Shimmer className="w-20 h-4 mb-3" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="flex flex-col items-center gap-2 p-3 rounded-lg border border-gray-100"
          >
            <Shimmer className="w-8 h-8 rounded-md" />
            <Shimmer className="w-16 h-3" />
          </div>
        ))}
      </div>
    </div>
  );
}

function RecentReportsSkeleton() {
  return (
    <div className="bg-white border-y border-gray-100 md:rounded-xl md:border md:border-gray-100 md:shadow-sm">
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-gray-100">
        <Shimmer className="w-28 h-4" />
        <Shimmer className="w-16 h-4" />
      </div>
      <div className="divide-y divide-gray-50">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-3.5">
            <div className="flex-1 min-w-0 space-y-2">
              <Shimmer className="w-3/4 h-4" />
              <div className="flex items-center gap-2">
                <Shimmer className="w-20 h-3" />
                <Shimmer className="w-16 h-3" />
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Shimmer className="w-20 h-6 rounded-full" />
              <Shimmer className="w-4 h-4" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function DashboardLoading() {
  return (
    <div className="flex flex-col min-h-screen pb-14 md:pb-0">
      <TopbarSkeleton />
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 pt-4 md:pt-6 pb-2 md:pb-6 space-y-4 md:space-y-6">
        <WelcomeSkeleton />
        <StatsGridSkeleton />
        <QuickActionsSkeleton />
        <div className="-mx-4 md:mx-0">
          <RecentReportsSkeleton />
        </div>
      </main>
    </div>
  );
}
