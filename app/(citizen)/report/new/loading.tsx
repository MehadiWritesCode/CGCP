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

// app/(citizen)/report/new/loading.tsx

function Shimmer({
  className,
  style,
}: {
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={`bg-gray-100 rounded-lg animate-pulse ${className ?? ""}`}
      style={style}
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

function ToggleRowSkeleton() {
  return (
    <div className="w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl border-2 border-gray-100 bg-white">
      <Shimmer className="w-9 h-9 rounded-xl shrink-0" />
      <div className="flex-1 min-w-0 space-y-1.5">
        <Shimmer className="w-32 h-3.5" />
        <Shimmer className="w-48 h-3" />
      </div>
      <Shimmer className="w-11 h-6 rounded-full shrink-0" />
    </div>
  );
}

function SectionSkeleton({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
      <div className="px-4 py-3 border-b border-gray-50 flex items-center justify-between">
        <Shimmer className={`h-4 ${title}`} />
      </div>
      <div className="px-4 py-4 space-y-3">{children}</div>
    </div>
  );
}

function FieldSkeleton({ wide = false }: { wide?: boolean }) {
  return (
    <div className="space-y-1.5">
      <Shimmer className={`h-3.5 ${wide ? "w-36" : "w-24"}`} />
      <Shimmer className="w-full h-11 rounded-xl" />
    </div>
  );
}

export default function NewReportLoading() {
  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <TopbarSkeleton />

      {/* Progress bar */}
      <div className="h-1 bg-gray-100">
        <div className="h-full bg-green-200 w-0 animate-pulse" />
      </div>

      <main
        className="flex-1 px-4 md:px-6 py-5 max-w-4xl w-full mx-auto space-y-3"
        style={{ paddingBottom: "calc(56px + 1.25rem)" }}
      >
        {/* Emergency toggle */}
        <ToggleRowSkeleton />

        {/* DescriptionSection */}
        <SectionSkeleton title="w-32">
          <FieldSkeleton wide />
          <div className="space-y-1.5">
            <Shimmer className="w-24 h-3.5" />
            <Shimmer className="w-full rounded-xl h-28" />
          </div>
        </SectionSkeleton>

        {/* LocationSection */}
        <SectionSkeleton title="w-16">
          {/* GPS button */}
          <Shimmer className="w-full h-11 rounded-xl" />
          {/* বিভাগ, জেলা, উপজেলা, ইউনিয়ন, বিস্তারিত ঠিকানা */}
          <FieldSkeleton />
          <FieldSkeleton />
          <FieldSkeleton />
          <FieldSkeleton wide />
          <FieldSkeleton wide />
        </SectionSkeleton>

        {/* MediaSection */}
        <SectionSkeleton title="w-28">
          <div className="w-full border-2 border-dashed border-gray-200 rounded-xl p-5 flex flex-col items-center gap-2">
            <Shimmer className="w-10 h-10 rounded-xl" />
            <Shimmer className="w-36 h-3.5" />
            <Shimmer className="w-44 h-3" />
          </div>
        </SectionSkeleton>

        {/* Anonymous toggle */}
        <ToggleRowSkeleton />

        {/* Submit button */}
        <Shimmer className="w-full h-12 rounded-xl" />
      </main>
    </div>
  );
}
