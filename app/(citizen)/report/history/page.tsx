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

//  app/(citizen)/report/history/page.tsx

import Link from "next/link";
import { redirect } from "next/navigation";
import { FilePlus } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { Button } from "@/components/ui/button";
import { Topbar } from "@/components/citizen/Topbar";
import { ReportHistorySummary } from "@/components/citizen/report/report-history/ReportHistorySummary";
import { ReportHistoryList } from "@/components/citizen/report/report-history/ReportHistoryList";
import {
  fetchCitizenReports,
  fetchCitizenProfile,
} from "@/lib/queries/citizen/report-history";
import { ACTIVE_STATUSES } from "@/components/citizen/report/report-history/config";

export const revalidate = 0; // always fresh — user-specific data

export default async function ReportHistoryPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [reports, profile] = await Promise.all([
    fetchCitizenReports(user.id),
    fetchCitizenProfile(user.id),
  ]);

  // Compute summary counts from validated data
  const total = reports.length;
  const resolved = reports.filter((r) => r.status === "resolved").length;
  const pending = reports.filter((r) => ACTIVE_STATUSES.has(r.status)).length;

  return (
    <div className="flex flex-col min-h-screen pb-20 md:pb-0">
      <Topbar title="আমার রিপোর্ট" userName={profile?.full_name ?? undefined} />

      <main className="flex-1 px-4 md:px-6 py-6 max-w-3xl w-full mx-auto space-y-5">
        {/* Summary cards */}
        <ReportHistorySummary
          total={total}
          pending={pending}
          resolved={resolved}
        />

        {/* New report CTA */}
        <Link href="/report/new">
          <Button className="w-full h-11 bg-green-600 hover:bg-green-700 text-white gap-2">
            <FilePlus className="w-4 h-4" />
            নতুন রিপোর্ট করুন
          </Button>
        </Link>

        {/* Report list */}
        <ReportHistoryList reports={reports} total={total} />
      </main>
    </div>
  );
}
