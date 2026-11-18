"use client";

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

export default function ReportHistoryLoading() {
  return (
    <div className="flex flex-col min-h-screen pb-20 md:pb-0">
      {/* Topbar Skeleton */}
      <div className="bg-white border-b border-gray-100 px-4 md:px-6 py-4 sticky top-0 z-50">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex-1">
            <div className="h-6 w-32 bg-gray-200 rounded-md animate-shimmer"></div>
            <div className="h-4 w-24 bg-gray-100 rounded-md mt-2 animate-shimmer"></div>
          </div>
          <div className="w-10 h-10 rounded-full bg-gray-200 animate-shimmer"></div>
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 px-4 md:px-6 py-6 max-w-3xl w-full mx-auto space-y-5">
        {/* Summary Cards Skeleton */}
        <div className="grid grid-cols-3 gap-3">
          {[...Array(3)].map((_, i) => (
            <div
              key={i}
              className="bg-white rounded-xl border border-gray-100 p-4 text-center"
            >
              <div className="h-8 w-12 bg-gray-200 rounded-md animate-shimmer mx-auto mb-2"></div>
              <div className="h-4 w-16 bg-gray-100 rounded-md animate-shimmer mx-auto"></div>
            </div>
          ))}
        </div>

        {/* New Report Button Skeleton */}
        <div className="w-full h-11 bg-gray-200 rounded-lg animate-shimmer"></div>

        {/* Report List Container Skeleton */}
        <div className="bg-white rounded-xl border border-gray-100 overflow-hidden">
          {/* List Header Skeleton */}
          <div className="px-4 py-3.5 border-b border-gray-100">
            <div className="h-5 w-32 bg-gray-200 rounded-md animate-shimmer"></div>
          </div>

          {/* List Items Skeleton */}
          <div className="divide-y divide-gray-50">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="flex items-center gap-3 px-4 py-4 hover:bg-gray-50 transition-colors"
              >
                {/* Icon Skeleton */}
                <div className="w-10 h-10 rounded-xl bg-gray-100 flex-shrink-0 animate-shimmer"></div>

                {/* Content Skeleton */}
                <div className="flex-1 min-w-0 space-y-2">
                  {/* Title and Icons */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="h-4 w-40 bg-gray-200 rounded-md animate-shimmer"></div>
                    <div className="w-3.5 h-3.5 rounded-full bg-gray-100 animate-shimmer flex-shrink-0"></div>
                  </div>

                  {/* Metadata */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <div className="h-3 w-24 bg-gray-100 rounded-md animate-shimmer"></div>
                    <span className="text-gray-200">•</span>
                    <div className="h-3 w-32 bg-gray-100 rounded-md animate-shimmer"></div>
                    <span className="text-gray-200">•</span>
                    <div className="h-3 w-20 bg-gray-100 rounded-md animate-shimmer"></div>
                  </div>
                </div>

                {/* Status and Arrow Skeleton */}
                <div className="flex items-center gap-2 flex-shrink-0">
                  <div className="h-5 w-16 bg-gray-100 rounded-full animate-shimmer"></div>
                  <div className="w-4 h-4 text-gray-300">→</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <style jsx>{`
        @keyframes shimmer {
          0% {
            background-position: -1000px 0;
          }
          100% {
            background-position: 1000px 0;
          }
        }

        .animate-shimmer {
          background: linear-gradient(
            90deg,
            #f3f4f6 0%,
            #e5e7eb 50%,
            #f3f4f6 100%
          );
          background-size: 1000px 100%;
          animation: shimmer 2s infinite;
        }
      `}</style>
    </div>
  );
}
