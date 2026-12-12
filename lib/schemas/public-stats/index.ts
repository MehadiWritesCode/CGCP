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

// lib/schemas/public-stats.ts

import { z } from "zod";
import { Constants } from "@/types/database.types";

// ── Raw DB row schemas ────────────────────────────────────────────────────────

export const ReportRowSchema = z.object({
  id: z.string().uuid(),
  status: z.enum([...Constants.public.Enums.report_status]),
  sub_category: z.enum([...Constants.public.Enums.report_category]).nullable(),
  division: z.string().nullable(),
  district: z.string().nullable(),
  upazila: z.string().nullable(),
  union_or_ward: z.string().nullable(),
  is_emergency: z.boolean(),
  created_at: z.string().datetime({ offset: true }),
  resolved_at: z.string().datetime({ offset: true }).nullable(),
  // Department assignment
  assigned_dept_id: z.string().nullable(),
  // AI fields — ai_rejected does NOT exist; use ai_verdict instead
  ai_verified: z.boolean().nullable(),
  ai_verdict: z.string().nullable().optional(),
  ai_checked_at: z.string().datetime({ offset: true }).nullable(),
  ai_confidence_score: z.number().nullable(),
});

export type ReportRow = z.infer<typeof ReportRowSchema>;

export const MonthlyRowSchema = z.object({
  id: z.string().uuid(),
  status: z.string(),
});

export type MonthlyRow = z.infer<typeof MonthlyRowSchema>;

// ── Computed / output shapes ──────────────────────────────────────────────────

export const DivisionStatSchema = z.object({
  name: z.string(),
  total: z.number().int().nonnegative(),
  resolved: z.number().int().nonnegative(),
});
export type DivisionStat = z.infer<typeof DivisionStatSchema>;

export const DistrictStatSchema = z.object({
  name: z.string(),
  total: z.number().int().nonnegative(),
  resolved: z.number().int().nonnegative(),
});
export type DistrictStat = z.infer<typeof DistrictStatSchema>;

export const CategoryStatSchema = z.object({
  key: z.string(),
  count: z.number().int().nonnegative(),
});
export type CategoryStat = z.infer<typeof CategoryStatSchema>;

export const AIStatsSchema = z.object({
  verified: z.number().int().nonnegative(),
  // "rejected" here means ai_verdict === 'rejected' (derived, not a DB column)
  rejected: z.number().int().nonnegative(),
  unchecked: z.number().int().nonnegative(),
  avgConfidence: z.number().int().min(0).max(100),
});
export type AIStats = z.infer<typeof AIStatsSchema>;

export const DepartmentStatsSchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string(),
  assigned: z.number().int().nonnegative(),
  resolved: z.number().int().nonnegative(),
  resolutionRate: z.number().int().min(0).max(100),
  avgResolutionHours: z.number().int().nonnegative(),
});
export type DepartmentStats = z.infer<typeof DepartmentStatsSchema>;

export const ComplaintTopDeptSchema = z.object({
  name: z.string(),
  count: z.number().int().nonnegative(),
});
export type ComplaintTopDept = z.infer<typeof ComplaintTopDeptSchema>;

export const ComplaintStatsSchema = z.object({
  total: z.number().int().nonnegative(),
  submitted: z.number().int().nonnegative(),
  underReview: z.number().int().nonnegative(),
  resolved: z.number().int().nonnegative(),
  rejected: z.number().int().nonnegative(),
  topDepartments: z.array(ComplaintTopDeptSchema),
});
export type ComplaintStats = z.infer<typeof ComplaintStatsSchema>;

export const HistoricalTrendSchema = z.object({
  date: z.string(),
  total: z.number().int().nonnegative(),
  resolved: z.number().int().nonnegative(),
  resolutionRate: z.number().int().min(0).max(100),
  emergencyCount: z.number().int().nonnegative(),
});
export type HistoricalTrend = z.infer<typeof HistoricalTrendSchema>;

// ── Main output schema ────────────────────────────────────────────────────────

export const PublicStatsSchema = z.object({
  total: z.number().int().nonnegative(),
  resolved: z.number().int().nonnegative(),
  pending: z.number().int().nonnegative(),
  emergency: z.number().int().nonnegative(),
  resolutionRate: z.number().int().min(0).max(100),
  avgResolutionHours: z.number().int().nonnegative(),
  totalUsers: z.number().int().nonnegative(),

  thisMonthTotal: z.number().int().nonnegative(),
  thisMonthResolved: z.number().int().nonnegative(),
  lastMonthTotal: z.number().int().nonnegative(),
  lastMonthResolved: z.number().int().nonnegative(),
  resolutionTrend: z.number().int(),

  topCategories: z.array(CategoryStatSchema).max(10),
  parentCounts: z.record(z.string(), z.number().int().nonnegative()),

  topDivisions: z.array(DivisionStatSchema),
  topDistricts: z.array(DistrictStatSchema).max(10),
  topUpazilas: z.array(CategoryStatSchema).max(10),

  aiStats: AIStatsSchema,
  topDepartments: z.array(DepartmentStatsSchema).max(10),
  complaintStats: ComplaintStatsSchema,
  historicalTrend: z.array(HistoricalTrendSchema),
});

export type PublicStats = z.infer<typeof PublicStatsSchema>;
