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

import { getMyProfileLocation } from "@/lib/queries/citizen/profile";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { getT } from "@/lib/i18n/server";
import { CitizenTopbar } from "@/components/citizen/CitizenTopbar";
import { NewReportForm } from "@/components/citizen/report/new-report/NewReportForm";

export const maxDuration = 60;

export default async function NewReportPage() {
  const t = await getT();
  const [profile, user] = await Promise.all([
    getMyProfileLocation(),
    getCurrentUser(),
  ]);
  return (
    <NewReportForm
      profileLocation={profile}
      userId={user?.id}
      topbar={<CitizenTopbar title={t("rn.pageTitle")} />}
    />
  );
}
