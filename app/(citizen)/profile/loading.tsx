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

// app/(citizen)/profile/loading.tsx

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

function AvatarCardSkeleton() {
  return (
    <div className="bg-white md:rounded-2xl md:border md:border-gray-100 md:shadow-sm px-4 py-5 md:p-6 flex items-center gap-4">
      <Shimmer className="w-16 h-16 rounded-full shrink-0" />
      <div className="space-y-2 flex-1 min-w-0">
        <Shimmer className="w-40 h-5" />
        <Shimmer className="w-52 h-4" />
        <Shimmer className="w-24 h-4" />
      </div>
    </div>
  );
}

function InfoSectionSkeleton({ rows }: { rows: number }) {
  return (
    <div className="bg-white md:rounded-xl md:border md:border-gray-100 p-4 md:p-5 space-y-1">
      <Shimmer className="w-24 h-4 mb-3" />
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="flex justify-between items-center py-2.5 border-b border-gray-100 last:border-b-0"
        >
          <Shimmer className="w-24 h-3.5" />
          <Shimmer className="w-28 h-3.5" />
        </div>
      ))}
    </div>
  );
}

function ProfileInfoDisplaySkeleton() {
  return (
    <div className="space-y-3">
      <InfoSectionSkeleton rows={3} />
      <InfoSectionSkeleton rows={1} />
      <InfoSectionSkeleton rows={7} />
    </div>
  );
}

function FormSectionSkeleton({ fields }: { fields: number }) {
  return (
    <div className="space-y-3">
      <Shimmer className="w-28 h-4 mb-1" />
      {Array.from({ length: fields }).map((_, i) => (
        <div key={i} className="space-y-1.5">
          <Shimmer className="w-24 h-3.5" />
          <Shimmer className="w-full h-11 rounded-xl" />
        </div>
      ))}
    </div>
  );
}

function ProfileFormSkeleton() {
  return (
    <div className="bg-white md:rounded-2xl md:border md:border-gray-100 md:shadow-sm p-4 md:p-6 space-y-5">
      <div className="space-y-1 mb-5">
        <Shimmer className="w-44 h-5" />
        <Shimmer className="w-64 h-4" />
      </div>
      {/* ব্যক্তিগত তথ্য section */}
      <FormSectionSkeleton fields={3} />
      {/* date + gender grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Shimmer className="w-20 h-3.5" />
          <Shimmer className="w-full h-11 rounded-xl" />
        </div>
        <div className="space-y-1.5">
          <Shimmer className="w-16 h-3.5" />
          <Shimmer className="w-full h-11 rounded-xl" />
        </div>
      </div>
      <div className="space-y-1.5">
        <Shimmer className="w-24 h-3.5" />
        <Shimmer className="w-full h-11 rounded-xl" />
      </div>
      {/* ঠিকানা section */}
      <FormSectionSkeleton fields={4} />
      {/* Submit button */}
      <Shimmer className="w-full h-12 rounded-xl" />
    </div>
  );
}

export default function ProfileLoading() {
  return (
    <div
      className="flex flex-col min-h-screen bg-gray-50"
      style={{ paddingBottom: "calc(56px + 1.25rem)" }}
    >
      <TopbarSkeleton />
      <main className="flex-1 px-4 md:px-6 py-4 md:py-5 w-full">
        <div className="max-w-7xl mx-auto space-y-4 md:space-y-5">
          <AvatarCardSkeleton />
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-5">
            <div className="lg:col-span-1">
              <div className="lg:sticky lg:top-24">
                <Shimmer className="w-20 h-4 mb-3 px-4 md:px-0" />
                <ProfileInfoDisplaySkeleton />
              </div>
            </div>
            <div className="lg:col-span-2 -mx-4 md:mx-0 px-4 md:px-0">
              <ProfileFormSkeleton />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
