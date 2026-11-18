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

// app/(citizen)/profile/complete/loading.tsx

function Shimmer({ className }: { className?: string }) {
  return (
    <div
      className={`bg-gray-100 rounded-lg animate-pulse ${className ?? ""}`}
    />
  );
}

function NavSkeleton() {
  return (
    <nav className="bg-white border-b border-gray-100 px-4 md:px-6 py-3 md:py-4 sticky top-0 z-10">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2 md:gap-3">
          <Shimmer className="w-8 h-8 md:w-10 md:h-10 rounded-md shrink-0" />
          <Shimmer className="w-12 h-5" />
        </div>
        <Shimmer className="w-8 h-4 sm:w-16" />
      </div>
    </nav>
  );
}

function FieldSkeleton({ label = true }: { label?: boolean }) {
  return (
    <div className="space-y-1.5">
      {label && <Shimmer className="w-36 h-3.5" />}
      <Shimmer className="w-full h-11 rounded-xl" />
    </div>
  );
}

export default function ProfileCompleteLoading() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <NavSkeleton />

      {/* Progress bar */}
      <div className="h-1 bg-gray-100">
        <div className="h-full bg-green-200 w-2/3 animate-pulse" />
      </div>

      <main
        className="flex-1 px-4 md:px-6 py-5 md:py-8 w-full"
        style={{ paddingBottom: "calc(56px + 1.25rem)" }}
      >
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="mb-6 md:mb-8 flex flex-col items-center gap-2">
            <Shimmer className="w-56 h-8 md:h-9" />
            <Shimmer className="w-64 h-4 md:h-5" />
          </div>

          {/* Form card */}
          <div className="bg-white md:rounded-2xl md:border md:border-gray-100 md:shadow-sm -mx-4 md:mx-0 px-4 md:px-6 py-6 md:py-8 space-y-5">
            {/* ব্যক্তিগত তথ্য section */}
            <Shimmer className="w-32 h-4" />
            <div className="space-y-3">
              <FieldSkeleton />
              {/* date + gender grid */}
              <div className="grid grid-cols-2 gap-3">
                <FieldSkeleton />
                <FieldSkeleton />
              </div>
            </div>

            {/* স্থায়ী ঠিকানা section */}
            <Shimmer className="w-28 h-4 mt-2" />
            <div className="space-y-3">
              {/* বিভাগ, জেলা, উপজেলা, ইউনিয়ন */}
              <FieldSkeleton />
              <FieldSkeleton />
              <FieldSkeleton />
              <FieldSkeleton />
              {/* গ্রাম + রাস্তা grid */}
              <div className="grid grid-cols-2 gap-3">
                <FieldSkeleton />
                <FieldSkeleton />
              </div>
              {/* postal code — w-40 like real field */}
              <div className="space-y-1.5">
                <Shimmer className="w-24 h-3.5" />
                <Shimmer className="w-40 h-11 rounded-xl" />
              </div>
            </div>

            {/* Submit button */}
            <Shimmer className="w-full h-12 rounded-xl" />
          </div>

          {/* Footer trust text */}
          <div className="mt-6 md:mt-8 flex justify-center">
            <Shimmer className="w-64 h-4" />
          </div>
        </div>
      </main>
    </div>
  );
}
