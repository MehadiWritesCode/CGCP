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

import { Button } from "@/components/ui/button";
import { CitizenTopbar } from "@/components/citizen/CitizenTopbar";
import { ReportHistorySummary } from "@/components/citizen/report/report-history/ReportHistorySummary";
import { ReportHistoryList } from "@/components/citizen/report/report-history/ReportHistoryList";
import {
  fetchCitizenReportsPage,
  fetchCitizenReportCounts,
} from "@/lib/queries/citizen/report-history";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { getT } from "@/lib/i18n/server";

// User-specific page (reads auth cookies) → always rendered per request.
// Freshness after mutations is handled by revalidatePath() in the actions.

export default async function ReportHistoryPage() {
  const user = await getCurrentUser();
  const t = await getT();

  if (!user) redirect("/login");

  // All independent → one parallel round-trip.
  // Only the first page of rows is loaded; summary numbers come from COUNT queries.
  const [{ reports, hasMore }, counts] = await Promise.all([
    fetchCitizenReportsPage(user.id),
    fetchCitizenReportCounts(user.id),
  ]);

  return (
    <div className="flex flex-col min-h-screen pb-20 md:pb-0">
      <CitizenTopbar title={t("rh.pageTitle")} />

      <main className="flex-1 px-4 md:px-6 py-6 max-w-3xl w-full mx-auto space-y-5">
        {/* Summary cards */}
        <ReportHistorySummary
          total={counts.total}
          pending={counts.pending}
          resolved={counts.resolved}
        />

        {/* New report CTA */}
        <Link href="/report/new">
          <Button className="w-full h-11 bg-green-600 hover:bg-green-700 text-white gap-2">
            <FilePlus className="w-4 h-4" />
            {t("rh.newReport")}
          </Button>
        </Link>

        {/* Report list */}
        <ReportHistoryList
          reports={reports}
          hasMore={hasMore}
          total={counts.total}
        />
      </main>
    </div>
  );
}
