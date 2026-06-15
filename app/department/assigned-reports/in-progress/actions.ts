"use server";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function getInProgressReports() {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    },
  );

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    const { data: profile } = await supabase
      .from("profiles")
      .select("department_id")
      .eq("id", user.id)
      .single();

    if (!profile?.department_id) return null;

    const { data: reports } = await supabase
      .from("reports")
      .select(
        "id, title, sub_category, status, created_at, updated_at, citizen_id, upvote_count, is_emergency",
      )
      .eq("assigned_dept_id", profile.department_id)
      .eq("status", "in_progress")
      .order("updated_at", { ascending: false });

    if (!reports) return [];

    const citizenIds = [...new Set(reports.map((r) => r.citizen_id))];
    const { data: citizens } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", citizenIds);

    const citizenMap = new Map(citizens?.map((c) => [c.id, c.full_name]) || []);

    return reports.map((r) => ({
      ...r,
      citizen_name: citizenMap.get(r.citizen_id) || "Unknown",
      days_in_progress: Math.round(
        (new Date().getTime() - new Date(r.updated_at).getTime()) /
          (1000 * 60 * 60 * 24),
      ),
    }));
  } catch (error) {
    console.error("Error fetching in-progress reports:", error);
    return null;
  }
}
