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

// app/(citizen)/notifications/page.tsx
import { redirect } from "next/navigation";
import { CitizenTopbar } from "@/components/citizen/CitizenTopbar";
import { NotificationList } from "@/components/citizen/notification/NotificationList";
import { PushSubscribeButton } from "@/components/citizen/notification/PushSubscribeButton";

import { fetchUserNotifications } from "@/lib/queries/citizen/notification";
import { MarkAllReadButton } from "@/components/citizen/notification/MarkAllReadBtn";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { getLocale, getT } from "@/lib/i18n/server";
import { localizeDigits } from "@/lib/i18n/translate";

export const revalidate = 0; // always fresh — notifications are user-specific

export default async function NotificationsPage() {
  const user = await getCurrentUser();
  const t = await getT();
  const locale = await getLocale();

  if (!user) {
    redirect("/login");
  }

  const notifications = await fetchUserNotifications(user.id);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="flex flex-col min-h-screen pb-20 md:pb-0">
      <CitizenTopbar title={t("cnav.notifications")} />

      <main className="flex-1 px-4 md:px-6 py-6 max-w-2xl w-full mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-gray-800">{t("nt.all")}</h2>
            {unreadCount > 0 && (
              <p className="text-xs text-gray-500 mt-0.5">
                {t("nt.unread", { n: localizeDigits(unreadCount, locale) })}
              </p>
            )}
          </div>
          <MarkAllReadButton userId={user.id} unreadCount={unreadCount} />
        </div>
        <PushSubscribeButton />
        <NotificationList notifications={notifications} />
      </main>
    </div>
  );
}
