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
import { Topbar } from "@/components/citizen/Topbar";
import { AvatarCard } from "@/components/citizen/profile/ui/AvatarCard";
import { ProfileForm } from "@/components/citizen/profile/ProfileForm";
import { ProfileInfoDisplay } from "@/components/citizen/profile/ui/ProfileInfoDisplay";
import { getMyProfile } from "@/lib/queries/citizen/profile";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { getT } from "@/lib/i18n/server";

export default async function ProfilePage() {
  const t = await getT();
  const [loaded, user] = await Promise.all([getMyProfile(), getCurrentUser()]);

  if (!loaded) redirect("/login");

  // Fall back to the Google photo when no avatar is stored in profiles.
  const profile = {
    ...loaded,
    avatar_url: loaded.avatar_url ?? user?.avatarUrl ?? null,
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Topbar
        title={t("cnav.profile")}
        userName={profile.full_name}
        avatarUrl={profile.avatar_url}
      />

      <main
        className="flex-1 px-4 md:px-6 py-4 md:py-5 w-full"
        style={{ paddingBottom: "calc(56px + 1.25rem)" }}
      >
        {/* Container */}
        <div className="max-w-7xl mx-auto space-y-4 md:space-y-5">
          {/* Avatar Card - Full Width */}
          <AvatarCard profile={profile} />

          {/* Two Column Layout - Desktop: 1fr 2fr, Mobile: Single Column */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 md:gap-5">
            {/* Left Column - Profile Info Display (Sticky on Desktop) */}
            <div className="lg:col-span-1">
              <div className="lg:sticky lg:top-24">
                <h2 className="text-sm md:text-base font-bold text-gray-900 mb-3 px-4 md:px-0 -mx-4 md:mx-0 md:px-0">
                  {t("pf.summary")}
                </h2>
                <ProfileInfoDisplay profile={profile} />
              </div>
            </div>

            {/* Right Column - Edit Form */}
            <div className="lg:col-span-2 -mx-4 md:mx-0 px-4 md:px-0">
              <div className="bg-white md:rounded-2xl md:border md:border-gray-100 md:shadow-sm p-4 md:p-6">
                <h2 className="text-base md:text-lg font-bold text-gray-900 mb-1">
                  {t("pf.update")}
                </h2>
                <p className="text-xs md:text-sm text-gray-500 mb-5 md:mb-6">
                  {t("pf.updateSub")}
                </p>
                <ProfileForm profile={profile} />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
