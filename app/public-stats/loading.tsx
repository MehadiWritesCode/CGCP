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

export default function PublicStatsLoading() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center gap-3 px-4 md:px-6 h-14">
          <div className="w-8 h-8 rounded-lg shimmer shrink-0" />
          <div className="flex-1">
            <div className="h-4 w-40 rounded-md shimmer" />
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="w-1.5 h-1.5 rounded-full shimmer" />
            <div className="h-3 w-12 rounded-md shimmer" />
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto py-4 md:py-8 md:px-6 space-y-3 md:space-y-5">
        {/* Page header */}
        <div className="px-4 md:px-0 pb-2 border-b border-gray-200 space-y-2">
          <div className="h-5 w-44 rounded-md shimmer" />
          <div className="h-3 w-64 rounded-md shimmer" />
        </div>

        {/* Core Stats Grid — edge-to-edge mobile */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-px md:gap-3 bg-gray-200 md:bg-transparent">
          {[...Array(4)].map((_, i) => (
            <div
              key={i}
              className="bg-white p-4 space-y-2 md:rounded-xl md:border md:border-gray-100"
            >
              <div className="h-3 w-16 rounded-md shimmer" />
              <div className="h-6 w-20 rounded-md shimmer" />
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-px md:gap-3 bg-gray-200 md:bg-transparent">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="bg-white p-4 space-y-2 md:rounded-xl md:border md:border-gray-100"
            >
              <div className="h-3 w-16 rounded-md shimmer" />
              <div className="h-6 w-20 rounded-md shimmer" />
            </div>
          ))}
        </div>

        {/* Trend + Emergency panels */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5">
          {[...Array(2)].map((_, i) => (
            <div
              key={i}
              className="mx-4 md:mx-0 bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-3"
            >
              <div className="h-4 w-32 rounded-md shimmer" />
              <div className="h-8 w-24 rounded-md shimmer" />
              <div className="h-3 w-full rounded-md shimmer" />
              <div className="h-3 w-3/4 rounded-md shimmer" />
            </div>
          ))}
        </div>

        {/* Historical trend chart */}
        <div className="mx-4 md:mx-0 bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-3">
          <div className="h-4 w-40 rounded-md shimmer" />
          <div className="h-48 w-full rounded-lg shimmer" />
        </div>

        {/* Section label */}
        <div className="px-4 md:px-0 pt-2">
          <div className="h-4 w-36 rounded-md shimmer" />
        </div>

        {/* AI verification + Department performance */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5">
          {[...Array(2)].map((_, i) => (
            <div
              key={i}
              className="mx-4 md:mx-0 bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-3"
            >
              <div className="h-4 w-32 rounded-md shimmer" />
              {[...Array(3)].map((_, j) => (
                <div
                  key={j}
                  className="flex items-center justify-between gap-3"
                >
                  <div className="h-3 w-24 rounded-md shimmer" />
                  <div className="h-3 w-12 rounded-md shimmer" />
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Complaints panel */}
        <div className="mx-4 md:mx-0 bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-3">
          <div className="h-4 w-44 rounded-md shimmer" />
          <div className="h-32 w-full rounded-lg shimmer" />
        </div>

        {/* Parent category breakdown */}
        <div className="mx-4 md:mx-0 bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-3">
          <div className="h-4 w-40 rounded-md shimmer" />
          <div className="space-y-2">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="space-y-1">
                <div className="flex items-center justify-between">
                  <div className="h-3 w-28 rounded-md shimmer" />
                  <div className="h-3 w-10 rounded-md shimmer" />
                </div>
                <div className="h-2 w-full rounded-full shimmer" />
              </div>
            ))}
          </div>
        </div>

        {/* Top sub-categories chart */}
        <div className="mx-4 md:mx-0 bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-3">
          <div className="h-4 w-40 rounded-md shimmer" />
          <div className="h-40 w-full rounded-lg shimmer" />
        </div>

        {/* Division chart */}
        <div className="mx-4 md:mx-0 bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-3">
          <div className="h-4 w-32 rounded-md shimmer" />
          <div className="h-40 w-full rounded-lg shimmer" />
        </div>

        {/* District + Upazila */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5">
          {[...Array(2)].map((_, i) => (
            <div
              key={i}
              className="mx-4 md:mx-0 bg-white rounded-xl border border-gray-100 shadow-sm p-5 space-y-3"
            >
              <div className="h-4 w-32 rounded-md shimmer" />
              <div className="h-32 w-full rounded-lg shimmer" />
            </div>
          ))}
        </div>

        {/* Footer note */}
        <div className="mx-4 md:mx-0 border border-gray-200 rounded-xl p-4 bg-white space-y-3">
          <div className="h-3 w-full rounded-md shimmer mx-auto" />
          <div className="h-3 w-2/3 rounded-md shimmer mx-auto" />
          <div className="flex items-center justify-center gap-6 mt-3">
            <div className="h-3 w-16 rounded-md shimmer" />
            <div className="h-3 w-16 rounded-md shimmer" />
            <div className="h-3 w-16 rounded-md shimmer" />
          </div>
        </div>

        <div className="h-4" />
      </main>

      <footer className="border-t border-gray-200 py-5 flex justify-center">
        <div className="h-3 w-56 rounded-md shimmer" />
      </footer>
    </div>
  );
}
