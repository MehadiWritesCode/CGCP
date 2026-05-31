// lib/queries/public-stats/index.ts

import "server-only";

import { createClient } from "@/lib/supabase/client";
import {
  ReportRowSchema,
  MonthlyRowSchema,
  type ReportRow,
  type MonthlyRow,
} from "@/lib/schemas/public-stats";

// ── Date helpers (computed once per request) ──────────────────────────────────

function getMonthBounds() {
  const now = new Date();
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return {
    thisMonthStartISO: thisMonthStart.toISOString(),
    lastMonthStartISO: lastMonthStart.toISOString(),
    thisMonthStartISOForLt: thisMonthStart.toISOString(),
  };
}

// ── Individual query functions ────────────────────────────────────────────────

export async function fetchAllReports(): Promise<ReportRow[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("reports")
    .select(
      "id, status, sub_category, division, district, upazila, union_or_ward, is_emergency, created_at, resolved_at",
    );

  if (error) {
    // Never expose raw Supabase error messages to callers
    console.error("[public-stats] fetchAllReports error:", error.message);
    throw new Error("প্রতিবেদন লোড করতে সমস্যা হয়েছে।");
  }

  // Validate and strip any unexpected fields
  const parsed = ReportRowSchema.array().safeParse(data ?? []);
  if (!parsed.success) {
    console.error(
      "[public-stats] fetchAllReports parse error:",
      parsed.error.flatten(),
    );
    throw new Error("ডেটা যাচাই করতে সমস্যা হয়েছে।");
  }

  return parsed.data;
}

export async function fetchThisMonthReports(): Promise<MonthlyRow[]> {
  const supabase = await createClient();
  const { thisMonthStartISO } = getMonthBounds();

  const { data, error } = await supabase
    .from("reports")
    .select("id, status")
    .gte("created_at", thisMonthStartISO);

  if (error) {
    console.error("[public-stats] fetchThisMonthReports error:", error.message);
    throw new Error("এই মাসের তথ্য লোড করতে সমস্যা হয়েছে।");
  }

  const parsed = MonthlyRowSchema.array().safeParse(data ?? []);
  if (!parsed.success) {
    console.error(
      "[public-stats] fetchThisMonthReports parse error:",
      parsed.error.flatten(),
    );
    throw new Error("ডেটা যাচাই করতে সমস্যা হয়েছে।");
  }

  return parsed.data;
}

export async function fetchLastMonthReports(): Promise<MonthlyRow[]> {
  const supabase = await createClient();
  const { lastMonthStartISO, thisMonthStartISOForLt } = getMonthBounds();

  const { data, error } = await supabase
    .from("reports")
    .select("id, status")
    .gte("created_at", lastMonthStartISO)
    .lt("created_at", thisMonthStartISOForLt);

  if (error) {
    console.error("[public-stats] fetchLastMonthReports error:", error.message);
    throw new Error("গত মাসের তথ্য লোড করতে সমস্যা হয়েছে।");
  }

  const parsed = MonthlyRowSchema.array().safeParse(data ?? []);
  if (!parsed.success) {
    console.error(
      "[public-stats] fetchLastMonthReports parse error:",
      parsed.error.flatten(),
    );
    throw new Error("ডেটা যাচাই করতে সমস্যা হয়েছে।");
  }

  return parsed.data;
}

export async function fetchTotalUsers(): Promise<number> {
  const supabase = await createClient();

  const { count, error } = await supabase
    .from("profiles")
    .select("id", { count: "exact", head: true });

  if (error) {
    console.error("[public-stats] fetchTotalUsers error:", error.message);
    throw new Error("ব্যবহারকারী সংখ্যা লোড করতে সমস্যা হয়েছে।");
  }

  return count ?? 0;
}
