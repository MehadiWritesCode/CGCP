"use server";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { Database } from "@/types/database.types";

type ReportStatus = Database["public"]["Enums"]["report_status"];

interface ReportListItem {
  id: string;
  title: string;
  sub_category: string;
  status: ReportStatus;
  created_at: string;
  citizen_name: string;
  is_emergency: boolean;
  upvote_count: number;
}

interface ReportListResponse {
  reports: ReportListItem[];
  total: number;
  counts: {
    assigned: number;
    in_progress: number;
    resolved: number;
  };
}

export async function getAssignedReports(
  status?: ReportStatus,
): Promise<ReportListResponse | null> {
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
    // Get current user
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return null;
    }

    // Get user's department
    const { data: profile } = await supabase
      .from("profiles")
      .select("department_id")
      .eq("id", user.id)
      .single();

    if (!profile?.department_id) {
      return null;
    }

    // Build query
    let query = supabase
      .from("reports")
      .select(
        "id, title, sub_category, status, created_at, citizen_id, is_emergency, upvote_count",
      )
      .eq("assigned_dept_id", profile.department_id)
      .order("created_at", { ascending: false });

    // Filter by status if provided
    if (status) {
      query = query.eq("status", status);
    }

    // Get reports
    const { data: allReports, error } = await query;

    if (error) throw error;
    if (!allReports) return null;

    // Get citizen names
    const citizenIds = [...new Set(allReports.map((r) => r.citizen_id))];
    const { data: citizens } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", citizenIds);

    const citizenMap = new Map(citizens?.map((c) => [c.id, c.full_name]) || []);

    // Get all reports for counting (without status filter)
    const { data: allReportsForCount } = await supabase
      .from("reports")
      .select("status")
      .eq("assigned_dept_id", profile.department_id);

    const counts = {
      assigned:
        allReportsForCount?.filter((r) => r.status === "assigned").length || 0,
      in_progress:
        allReportsForCount?.filter((r) => r.status === "in_progress").length ||
        0,
      resolved:
        allReportsForCount?.filter((r) => r.status === "resolved").length || 0,
    };

    // Format reports
    const reports: ReportListItem[] = allReports.map((r) => ({
      id: r.id,
      title: r.title,
      sub_category: r.sub_category || "Unknown",
      status: r.status as ReportStatus,
      created_at: r.created_at,
      citizen_name: citizenMap.get(r.citizen_id) || "Unknown",
      is_emergency: r.is_emergency,
      upvote_count: r.upvote_count,
    }));

    return {
      reports,
      total: reports.length,
      counts,
    };
  } catch (error) {
    console.error("Error fetching assigned reports:", error);
    return null;
  }
}
