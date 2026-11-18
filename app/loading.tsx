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

// app/loading.tsx
export default function Loading() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Topbar skeleton */}
      <div className="sticky top-0 z-10 bg-white border-b border-gray-100 px-4 h-14 flex items-center gap-3">
        <div className="w-8 h-8 rounded-full bg-gray-100 animate-pulse" />
        <div className="h-4 w-32 rounded-full bg-gray-100 animate-pulse" />
      </div>

      <main className="flex-1 px-4 md:px-6 py-6 max-w-3xl w-full mx-auto space-y-4">
        {/* Back link skeleton */}
        <div className="h-4 w-20 rounded-full bg-gray-100 animate-pulse" />

        {/* Header card skeleton */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-3">
          {/* Badges */}
          <div className="flex gap-2">
            <div className="h-6 w-20 rounded-full bg-gray-100 animate-pulse" />
            <div className="h-6 w-14 rounded-full bg-gray-100 animate-pulse" />
          </div>
          {/* Title */}
          <div className="space-y-2">
            <div className="h-5 w-3/4 rounded-full bg-gray-100 animate-pulse" />
            <div className="h-5 w-1/2 rounded-full bg-gray-100 animate-pulse" />
          </div>
          {/* Meta row */}
          <div className="flex gap-4">
            <div className="h-3.5 w-24 rounded-full bg-gray-100 animate-pulse" />
            <div className="h-3.5 w-28 rounded-full bg-gray-100 animate-pulse" />
            <div className="h-3.5 w-16 rounded-full bg-gray-100 animate-pulse" />
          </div>
          {/* Category pill */}
          <div className="h-6 w-24 rounded-full bg-gray-100 animate-pulse" />
        </div>

        {/* Action bar skeleton */}
        <div className="flex gap-2">
          <div className="h-8 w-28 rounded-lg bg-gray-100 animate-pulse" />
          <div className="h-8 w-20 rounded-lg bg-gray-100 animate-pulse" />
        </div>

        {/* Description skeleton */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-2">
          <div className="h-4 w-16 rounded-full bg-gray-100 animate-pulse mb-3" />
          <div className="h-3.5 w-full rounded-full bg-gray-100 animate-pulse" />
          <div className="h-3.5 w-full rounded-full bg-gray-100 animate-pulse" />
          <div className="h-3.5 w-4/5 rounded-full bg-gray-100 animate-pulse" />
          <div className="h-3.5 w-2/3 rounded-full bg-gray-100 animate-pulse" />
        </div>

        {/* Media grid skeleton */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <div className="h-4 w-28 rounded-full bg-gray-100 animate-pulse mb-3" />
          <div className="grid grid-cols-3 gap-3">
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                className="aspect-square rounded-lg bg-gray-100 animate-pulse"
                style={{ animationDelay: `${i * 100}ms` }}
              />
            ))}
          </div>
        </div>

        {/* Timeline skeleton */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <div className="h-4 w-16 rounded-full bg-gray-100 animate-pulse mb-5" />
          <div className="space-y-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="flex items-start gap-4">
                <div
                  className="w-7 h-7 rounded-full bg-gray-100 animate-pulse shrink-0"
                  style={{ animationDelay: `${i * 80}ms` }}
                />
                <div className="space-y-1.5 pt-1 flex-1">
                  <div
                    className="h-3.5 w-32 rounded-full bg-gray-100 animate-pulse"
                    style={{ animationDelay: `${i * 80}ms` }}
                  />
                  <div
                    className="h-3 w-24 rounded-full bg-gray-100 animate-pulse"
                    style={{ animationDelay: `${i * 80 + 40}ms` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
