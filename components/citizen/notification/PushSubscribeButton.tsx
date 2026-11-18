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

import { Button } from "@/components/ui/button";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import { Bell, BellRing, BellOff } from "lucide-react";

export function PushSubscribeButton() {
  const { permission, isSubscribed, loading, subscribe, unsubscribe } =
    usePushNotifications();

  if (permission === "granted" && isSubscribed) {
    return (
      <div className="inline-flex w-fit items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-1.5 text-sm text-green-700">
        <BellRing className="h-3.5 w-3.5 shrink-0" />
        <span className="font-medium">Push Notification চালু আছে</span>
        <Button
          onClick={unsubscribe}
          disabled={loading}
          variant="ghost"
          size="sm"
          className="h-auto gap-1 px-2 py-0.5 text-green-700 hover:bg-green-100 hover:text-green-800"
        >
          <BellOff className="h-3.5 w-3.5" />
          {loading ? "বন্ধ হচ্ছে..." : "বন্ধ করুন"}
        </Button>
      </div>
    );
  }

  if (permission === "denied") {
    return (
      <div className="inline-flex w-fit items-center gap-2 rounded-full border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm text-gray-600">
        <Bell className="h-3.5 w-3.5 shrink-0" />
        <span>ব্রাউজার সেটিংস থেকে notification permission চালু করুন</span>
      </div>
    );
  }

  return (
    <Button
      onClick={subscribe}
      disabled={loading}
      variant="outline"
      size="sm"
      className="gap-2 rounded-full"
    >
      <Bell className="h-3.5 w-3.5" />
      {loading ? "চালু হচ্ছে..." : "Push Notification চালু করুন"}
    </Button>
  );
}
