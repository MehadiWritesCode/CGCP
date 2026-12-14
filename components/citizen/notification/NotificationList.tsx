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

/**
 * components/citizen/notifications/ui/NotificationList.tsx
 */

import { BellOff } from "lucide-react";
import type { NotificationRow } from "@/lib/schemas/citizen/notification";
import { getLocale, getT } from "@/lib/i18n/server";
import { NOTIF_CONFIG, FALLBACK_NOTIF_CONFIG, formatNotifDate } from "./config";

interface Props {
  notifications: NotificationRow[];
}

export async function NotificationList({ notifications }: Props) {
  const t = await getT();
  const locale = await getLocale();
  if (notifications.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-100 text-center py-16">
        <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-3">
          <BellOff className="w-6 h-6 text-gray-300" />
        </div>
        <p className="text-sm text-gray-400">{t("nt.empty")}</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100 divide-y divide-gray-50">
      {notifications.map((notif) => {
        const config = NOTIF_CONFIG[notif.type] ?? FALLBACK_NOTIF_CONFIG;

        return (
          <div
            key={notif.id}
            className={`flex items-start gap-3 px-4 py-4 transition-colors ${
              !notif.is_read ? "bg-blue-50/30" : ""
            }`}
          >
            {/* Icon */}
            <div
              className={`w-9 h-9 rounded-full ${config.color} flex items-center justify-center shrink-0 text-lg`}
            >
              {config.emoji}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <p
                  className={`text-sm ${
                    !notif.is_read
                      ? "font-medium text-gray-900"
                      : "text-gray-700"
                  }`}
                >
                  {notif.title}
                </p>
                {!notif.is_read && (
                  <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-1.5" />
                )}
              </div>

              {notif.body && (
                <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                  {notif.body}
                </p>
              )}

              <p className="text-xs text-gray-400 mt-1.5">
                {formatNotifDate(notif.created_at, locale)}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
