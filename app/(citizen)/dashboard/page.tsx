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
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { Topbar } from "@/components/citizen/Topbar";
import { DashboardContent } from "@/components/citizen/dashboard/DashboardContent";
import { getT } from "@/lib/i18n/server";

export default async function DashboardPage() {
  const t = await getT();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  // তিনটা কোয়েরি একসাথে শুরু হয়। শুধু profile-এর জন্য অপেক্ষা করি (Topbar ও
  // redirect-এর জন্য দরকার), রিপোর্ট ও পরিসংখ্যান Suspense-এ স্ট্রিম হয়।
  const profilePromise = getDashboardProfile(user.id);
  const reportsPromise = getDashboardReports(user.id);
  const statsPromise = getDashboardStats(user.id);

  const profile = await profilePromise;
  if (!profile) redirect("/profile/complete");

  return (
    <div className="flex flex-col min-h-screen pb-14 md:pb-0">
      <Topbar
        title={t("cnav.dashboard")}
        userName={profile.full_name}
        avatarUrl={user.avatarUrl}
      />
      <DashboardContent
        profile={profile}
        reportsPromise={reportsPromise}
        statsPromise={statsPromise}
      />
    </div>
  );
}
