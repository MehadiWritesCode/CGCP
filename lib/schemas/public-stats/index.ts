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
});

export type PublicStats = z.infer<typeof PublicStatsSchema>;
