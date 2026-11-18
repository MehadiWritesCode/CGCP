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

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Topbar } from "@/components/citizen/Topbar";
import { NotificationList } from "@/components/citizen/notification/NotificationList";
import { PushSubscribeButton } from "@/components/citizen/notification/PushSubscribeButton";

import {
  fetchUserNotifications,
  fetchProfileName,
} from "@/lib/queries/citizen/notification";
import { MarkAllReadButton } from "@/components/citizen/notification/MarkAllReadBtn";

export const revalidate = 0; // always fresh — notifications are user-specific

export default async function NotificationsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [notifications, fullName] = await Promise.all([
    fetchUserNotifications(user.id),
    fetchProfileName(user.id),
  ]);

  const unreadCount = notifications.filter((n) => !n.is_read).length;

  return (
    <div className="flex flex-col min-h-screen pb-20 md:pb-0">
      <Topbar title="বিজ্ঞপ্তি" userName={fullName ?? undefined} />

      <main className="flex-1 px-4 md:px-6 py-6 max-w-2xl w-full mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-gray-800">সব বিজ্ঞপ্তি</h2>
            {unreadCount > 0 && (
              <p className="text-xs text-gray-500 mt-0.5">
                {unreadCount}টি অপঠিত বিজ্ঞপ্তি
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
