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

// Server component: one place that loads the signed-in citizen's name + photo
// for the Topbar. getCurrentProfile() is wrapped in React cache(), so pages
// that already call it do not trigger a second query.
import { Suspense } from "react";
import { Topbar } from "@/components/citizen/Topbar";
import { getCurrentProfile } from "@/lib/auth/getCurrentUser";

async function TopbarWithUser({ title }: { title: string }) {
  const current = await getCurrentProfile();
  return (
    <Topbar
      title={title}
      userName={current?.profile?.full_name ?? undefined}
      avatarUrl={current?.profile?.avatar_url ?? current?.user.avatarUrl ?? null}
    />
  );
}

export function CitizenTopbar({ title }: { title: string }) {
  // Page content streams immediately; the avatar fills in when the profile
  // arrives. The fallback is the same bar without the avatar.
  return (
    <Suspense fallback={<Topbar title={title} />}>
      <TopbarWithUser title={title} />
    </Suspense>
  );
}
