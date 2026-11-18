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

// components/citizen/dashboard/DashboardContent.tsx

import Link from "next/link";
import { FilePlus, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  reports: DashboardReport[];
  stats: DashboardStats;
}

export function DashboardContent({
  profile,
  reports,
  stats,
}: DashboardContentProps) {
  const firstName = profile.full_name?.split(" ")[0] ?? "নাগরিক";

  return (
    <main className="flex-1 w-full max-w-5xl mx-auto px-4 md:px-6 pt-4 md:pt-6 pb-2 md:pb-6 space-y-4 md:space-y-6">
      {/* Welcome + CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            স্বাগতম, {firstName} 👋
          </h2>
          <p className="text-sm text-gray-500 mt-0.5 flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            {profile.district ?? "অবস্থান অজানা"}
          </p>
        </div>
        <Link href="/report/new">
          <Button className="bg-green-600 hover:bg-green-700 text-white gap-2 h-10 w-full sm:w-auto">
            <FilePlus className="w-4 h-4" />
            নতুন রিপোর্ট করুন
          </Button>
        </Link>
      </div>

      {/* Stats grid */}
      <StatsGrid stats={stats} />

      {/* Quick actions */}
      <QuickActions />

      {/* Recent reports — on mobile stretches edge-to-edge via negative margin + padding trick */}
      <div className="-mx-4 md:mx-0">
        <RecentReports reports={reports} />
      </div>
    </main>
  );
}
