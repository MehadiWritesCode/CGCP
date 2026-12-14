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

// components/citizen/dashboard/DashboardContent.tsx

import { Suspense } from "react";
import Link from "next/link";
import { FilePlus, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getT } from "@/lib/i18n/server";
import { StatsGrid } from "./StatsGrid";
import { QuickActions } from "./QuickActions";
import { RecentReports } from "./RecentReports";
import type {
  DashboardProfile,
  DashboardReport,
  DashboardStats,
} from "@/lib/queries/citizen/dashboard";

interface DashboardContentProps {
  profile: DashboardProfile;
  reportsPromise: Promise<DashboardReport[]>;
  statsPromise: Promise<DashboardStats>;
}

function Shimmer({ className }: { className?: string }) {
  return (
    <div
      className={`bg-gray-100 rounded-lg animate-pulse ${className ?? ""}`}
    />
  );
}

function StatsFallback() {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {Array.from({ length: 4 }).map((_, i) => (
        <div
          key={i}
          className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3 shadow-sm"
        >
          <Shimmer className="w-10 h-10 rounded-lg shrink-0" />
          <div className="space-y-2 flex-1">
            <Shimmer className="w-10 h-6" />
            <Shimmer className="w-16 h-3" />
          </div>
        </div>
      ))}
    </div>
  );
}

function RecentFallback() {
  return (
    <div className="bg-white md:rounded-xl border border-gray-100 p-4 space-y-3">
      <Shimmer className="w-32 h-5" />
      {Array.from({ length: 3 }).map((_, i) => (
        <Shimmer key={i} className="w-full h-14" />
      ))}
    </div>
  );
}

async function StatsSection({ promise }: { promise: Promise<DashboardStats> }) {
  return <StatsGrid stats={await promise} />;
}

async function RecentSection({
  promise,
}: {
  promise: Promise<DashboardReport[]>;
}) {
  return <RecentReports reports={await promise} />;
}

export async function DashboardContent({
  profile,
  reportsPromise,
  statsPromise,
}: DashboardContentProps) {
  const t = await getT();
  const firstName = profile.full_name?.split(" ")[0] ?? t("dash.citizen");

  return (
    <main className="flex-1 w-full max-w-6xl mx-auto px-4 md:px-6 pt-4 md:pt-6 pb-2 md:pb-6 space-y-4 md:space-y-6">
      {/* Welcome + CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            {t("dash.welcome", { name: firstName })}
          </h2>
          <p className="text-sm text-gray-500 mt-0.5 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            {profile.district ?? t("dash.locationUnknown")}
          </p>
        </div>
        <Link href="/report/new">
          <Button className="bg-green-600 hover:bg-green-700 text-white gap-2 h-10 w-full sm:w-auto">
            <FilePlus className="w-4 h-4" />
            {t("dash.newReport")}
          </Button>
        </Link>
      </div>

      {/* Stats grid */}
      <Suspense fallback={<StatsFallback />}>
        <StatsSection promise={statsPromise} />
      </Suspense>

      {/* Quick actions */}
      <QuickActions />

      {/* Recent reports — on mobile stretches edge-to-edge via negative margin + padding trick */}
      <div className="-mx-4 md:mx-0">
        <Suspense fallback={<RecentFallback />}>
          <RecentSection promise={reportsPromise} />
        </Suspense>
      </div>
    </main>
  );
}
