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

//  lib/schemas/citizen/report-history/index.ts

import { z } from "zod";
import { Constants } from "@/types/database.types";

export const ReportStatusSchema = z.enum([
  ...Constants.public.Enums.report_status,
]);

export const ReportCategorySchema = z.enum([
  ...Constants.public.Enums.report_category,
]);

export type ReportStatus = z.infer<typeof ReportStatusSchema>;
export type ReportCategory = z.infer<typeof ReportCategorySchema>;

export const ReportHistoryRowSchema = z.object({
  id: z.string().uuid(),
  title: z.string().max(500),
  status: ReportStatusSchema,
  sub_category: ReportCategorySchema.nullable(),
  created_at: z.string().datetime({ offset: true }),
  address: z.string().max(500).nullable(),
  is_emergency: z.boolean(),
  is_anonymous: z.boolean(),
  upvote_count: z.number().int().nonnegative(),
  view_count: z.number().int().nonnegative(),
});

export type ReportHistoryRow = z.infer<typeof ReportHistoryRowSchema>;

export const CitizenProfileSchema = z.object({
  full_name: z.string().nullable(),
  total_reports: z.number().int().nonnegative(),
});

export type CitizenProfile = z.infer<typeof CitizenProfileSchema>;
