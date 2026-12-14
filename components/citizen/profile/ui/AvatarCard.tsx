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

import { Camera } from "lucide-react";
import { ProfileData } from "@/lib/queries/citizen/profile";
import { useLocale, useT } from "@/lib/i18n/client";
import { localizeDigits } from "@/lib/i18n/translate";

export function AvatarCard({ profile }: { profile: ProfileData }) {
  const t = useT();
  const locale = useLocale();
  return (
    <div className="bg-white md:rounded-2xl md:border md:border-gray-100 md:shadow-sm -mx-4 md:mx-0 px-4 py-4 flex items-center gap-4">
      <div className="relative">
        <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center overflow-hidden">
          {profile.avatar_url ? (
            <img
              src={profile.avatar_url}
              alt=""
              className="w-full h-full object-cover"
            />
          ) : (
            <span className="text-2xl font-bold text-green-700">
              {profile.full_name?.charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <button
          type="button"
          className="absolute bottom-0 right-0 w-6 h-6 bg-green-600 rounded-full flex items-center justify-center"
        >
          <Camera className="w-3.5 h-3.5 text-white" />
        </button>
      </div>

      <div>
        <p className="font-semibold text-gray-900">{profile.full_name}</p>
        <p className="text-sm text-gray-500">{profile.email}</p>
        <div className="flex items-center gap-2 mt-1">
          {profile.is_verified && (
            <span className="text-[11px] bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">
              {t("pf.verified")}
            </span>
          )}
          <span className="text-[11px] bg-green-50 text-green-600 px-2 py-0.5 rounded-full">
            {t("dash.citizen")}
          </span>
        </div>
      </div>

      <div className="ml-auto text-right">
        <p className="text-xl font-bold text-gray-900">
          {localizeDigits(profile.total_reports ?? 0, locale)}
        </p>
        <p className="text-[11px] text-gray-400">
          {t("pf.totalReports")}
        </p>
      </div>
    </div>
  );
}
