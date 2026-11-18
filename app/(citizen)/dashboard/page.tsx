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

import { redirect } from "next/navigation";
import {
  getDashboardProfile,
  getDashboardReports,
  getDashboardStats,
} from "@/lib/queries/citizen/dashboard";
import { Topbar } from "@/components/citizen/Topbar";
import { DashboardContent } from "@/components/citizen/dashboard/DashboardContent";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const profile = await getDashboardProfile(user.id);
  if (!profile) redirect("/profile/complete");

  const [reports, stats] = await Promise.all([
    getDashboardReports(user.id),
    getDashboardStats(user.id),
  ]);

  return (
    <div className="flex flex-col min-h-screen pb-14 md:pb-0">
      <Topbar title="ড্যাশবোর্ড" userName={profile.full_name} />
      <DashboardContent profile={profile} reports={reports} stats={stats} />
    </div>
  );
}
