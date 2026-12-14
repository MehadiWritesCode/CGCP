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

// components/citizen/dashboard/QuickActions.tsx

import Link from "next/link";
import { getT } from "@/lib/i18n/server";

export async function QuickActions() {
  const t = await getT();
  const actions = [
    { label: t("quick.hospital"), href: "/services/hospitals", emoji: "🏥" },
    { label: t("quick.emergency"), href: "/services/emergency", emoji: "🚨" },
    { label: t("cnav.chatbot"), href: "/chatbot", emoji: "🤖" },
    { label: t("dash.fileComplaint"), href: "/services/complaints", emoji: "📝" },
  ];

  return (
    <div className="bg-white rounded-xl border border-gray-100 p-4 shadow-sm">
      <h3 className="font-semibold text-gray-800 mb-3 text-sm">
        {t("dash.quickServices")}
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {actions.map((action) => (
          <Link
            key={action.href}
            href={action.href}
            className="flex flex-col items-center gap-2 p-3 rounded-lg border border-gray-100 hover:border-green-200 hover:bg-green-50 active:bg-green-100 transition-all text-center"
          >
            <span className="text-2xl">{action.emoji}</span>
            <span className="text-xs text-gray-600 font-medium leading-tight">
              {action.label}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
