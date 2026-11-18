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

// lib/schemas/citizen/report-details.ts
import { z } from "zod";

// ── DB enum mirrors (kept in sync with database.types.ts) ──────────────────
export const ReportStatusSchema = z.enum([
  "pending",
  "ai_rejected",
  "ai_verified",
  "assigned",
  "in_progress",
  "resolved",
  "closed",
  "reopened",
]);

export const ReportCategorySchema = z.enum([
  "murder",
  "robbery",
  "theft",
  "rape",
  "assault",
  "threat",
  "kidnapping",
  "fraud",
  "drug",
  "vandalism",
  "crime_other",
  "road_damage",
  "traffic_light",
  "street_light",
  "footpath",
  "bridge_damage",
  "drainage",
  "garbage",
  "public_property",
  "water_supply",
  "gas_supply",
  "urban_other",
  "fire",
  "flood",
  "accident",
  "building_collapse",
  "gas_leak",
  "emergency_other",
  "health_hazard",
  "epidemic",
  "hospital_issue",
  "health_other",
  "air_pollution",
  "water_pollution",
  "noise_pollution",
  "tree_cutting",
  "environment_other",
  "power_outage",
  "power_other",
  "other",
]);

export const MediaTypeSchema = z.enum(["image", "video"]);

// ── Server Action Input Schemas ────────────────────────────────────────────

/** Reopen a resolved report */
export const ReopenReportSchema = z.object({
  reportId: z.string().uuid("Invalid report ID"),
});

/** Toggle upvote on a report */
export const ToggleUpvoteSchema = z.object({
  reportId: z.string().uuid("Invalid report ID"),
});

// ── Query Result Shapes (runtime-validated from DB responses) ──────────────

export const ReportMediaSchema = z.object({
  id: z.string().uuid(),
  public_url: z.string().url(),
  media_type: MediaTypeSchema,
});

export const ReportUpdateSchema = z.object({
  id: z.string().uuid(),
  note: z.string().nullable(),
  is_public: z.boolean(),
  new_status: ReportStatusSchema,
  created_at: z.string(),
  updated_by: z
    .object({
      full_name: z.string().nullable(),
      role: z.string(),
    })
    .nullable(),
});

export const DepartmentSchema = z.object({
  name: z.string(),
  type: z.string(),
  head_phone: z.string().nullable(),
});

export const MatchedReportSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  status: ReportStatusSchema,
  is_anonymous: z.boolean(),
  reporter_name: z.string(),
});

export const ReportDetailSchema = z.object({
  id: z.string().uuid(),
  title: z.string(),
  description: z.string(),
  status: ReportStatusSchema,
  sub_category: z.string().nullable(),
  is_emergency: z.boolean(),
  is_anonymous: z.boolean(),
  address: z.string().nullable(),
  district: z.string().nullable(),
  division: z.string().nullable(),
  upazila: z.string().nullable(),
  latitude: z.number().nullable(),
  longitude: z.number().nullable(),
  view_count: z.number(),
  upvote_count: z.number(),
  ai_verdict: z.string().nullable(),
  ai_verified: z.boolean().nullable(),
  ai_confidence_score: z.number().nullable(),
  ai_checked_at: z.string().nullable(),
  matched_report: MatchedReportSchema.nullable(),
  resolution_note: z.string().nullable(),
  assigned_at: z.string().nullable(),
  resolved_at: z.string().nullable(),
  created_at: z.string(),
  updated_at: z.string(),
  report_media: z.array(ReportMediaSchema),
  report_updates: z.array(ReportUpdateSchema),
  departments: DepartmentSchema.nullable(),
});

// ── Inferred Types ─────────────────────────────────────────────────────────

export type ReportStatus = z.infer<typeof ReportStatusSchema>;
export type ReportCategory = z.infer<typeof ReportCategorySchema>;
export type ReportDetail = z.infer<typeof ReportDetailSchema>;
export type ReportMedia = z.infer<typeof ReportMediaSchema>;
export type ReportUpdate = z.infer<typeof ReportUpdateSchema>;
export type Department = z.infer<typeof DepartmentSchema>;
export type MatchedReport = z.infer<typeof MatchedReportSchema>;
export type ReopenReportInput = z.infer<typeof ReopenReportSchema>;
export type ToggleUpvoteInput = z.infer<typeof ToggleUpvoteSchema>;
