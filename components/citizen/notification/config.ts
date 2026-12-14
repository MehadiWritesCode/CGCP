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

// components/citizen/notifications/config.ts

import type { NotificationType } from "@/lib/schemas/citizen/notification";
import { dateLocale } from "@/lib/i18n/translate";
import type { Locale } from "@/lib/i18n/config";

export const NOTIF_CONFIG: Record<
  NotificationType,
  { emoji: string; color: string }
> = {
  report_submitted: { emoji: "📝", color: "bg-blue-50" },
  report_verified: { emoji: "✅", color: "bg-green-50" },
  report_assigned: { emoji: "📋", color: "bg-purple-50" },
  report_updated: { emoji: "🔄", color: "bg-orange-50" },
  report_resolved: { emoji: "🎉", color: "bg-green-50" },
  report_reopened: { emoji: "🔁", color: "bg-red-50" },
  complaint_update: { emoji: "📣", color: "bg-yellow-50" },
  system: { emoji: "⚙️", color: "bg-gray-50" },
};

export const FALLBACK_NOTIF_CONFIG = { emoji: "🔔", color: "bg-gray-50" };

export function formatNotifDate(iso: string, locale: Locale = "bn"): string {
  return new Date(iso).toLocaleDateString(dateLocale(locale), {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
