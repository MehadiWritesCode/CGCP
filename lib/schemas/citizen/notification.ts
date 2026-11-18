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

import { z } from "zod";
import { Constants } from "@/types/database.types";

export const NotificationTypeSchema = z.enum([
  ...Constants.public.Enums.notification_type,
]);

export type NotificationType = z.infer<typeof NotificationTypeSchema>;

export const NotificationRowSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  type: NotificationTypeSchema.catch("system"),
  title: z.string().max(500),
  body: z.string().max(2000).nullable(),
  is_read: z.boolean(),
  created_at: z.string().datetime({ offset: true }),
});

export type NotificationRow = z.infer<typeof NotificationRowSchema>;
