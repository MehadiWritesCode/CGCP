"use server";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

interface DashboardStats {
  totalReports: number;
  totalUsers: number;
  totalDepartments: number;
  totalCitizens: number;
  reportsByStatus: {
    pending: number;
    assigned: number;
    in_progress: number;
    resolved: number;
    ai_rejected: number;
  };
  reportsByDepartment: Array<{
    name: string;
    count: number;
  }>;
  resolutionRate: number;
  avgResolutionTime: number | null;
  recentActivities: Array<{
    id: string;
    type: string;
    description: string;
    timestamp: string;
  }>;
}

export async function getAdminDashboardStats(): Promise<DashboardStats | null> {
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
    // Get current user (verify admin)
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return null;
    }

    // Verify user is admin
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .single();

    if (profile?.role !== "admin") {
      return null;
    }

    // Get all reports
    const { data: allReports } = await supabase
      .from("reports")
      .select("id, status, created_at, resolved_at, assigned_dept_id");

    // Get all users
    const { data: allUsers } = await supabase
      .from("profiles")
      .select("id, role");

    // Get all departments
    const { data: allDepartments } = await supabase
      .from("departments")
      .select("id, name, type");

    // Calculate stats
    const totalReports = allReports?.length || 0;
    const totalUsers = allUsers?.length || 0;
    const totalDepartments = allDepartments?.length || 0;
    const totalCitizens =
      allUsers?.filter((u) => u.role === "citizen").length || 0;

    // Reports by status
    const reportsByStatus = {
      pending: allReports?.filter((r) => r.status === "pending").length || 0,
      assigned: allReports?.filter((r) => r.status === "assigned").length || 0,
      in_progress:
        allReports?.filter((r) => r.status === "in_progress").length || 0,
      resolved: allReports?.filter((r) => r.status === "resolved").length || 0,
      ai_rejected:
        allReports?.filter((r) => r.status === "ai_rejected").length || 0,
    };

    // Reports by department
    const deptMap = new Map(allDepartments?.map((d) => [d.id, d.name]) || []);
    const reportsByDeptMap = new Map<string, number>();
    allReports?.forEach((r) => {
      if (r.assigned_dept_id) {
        const count = reportsByDeptMap.get(r.assigned_dept_id) || 0;
        reportsByDeptMap.set(r.assigned_dept_id, count + 1);
      }
    });

    const reportsByDepartment = Array.from(reportsByDeptMap.entries()).map(
      ([deptId, count]) => ({
        name: deptMap.get(deptId) || "Unknown",
        count,
      }),
    );

    // Resolution rate
    const resolutionRate =
      totalReports > 0
        ? Math.round((reportsByStatus.resolved / totalReports) * 100)
        : 0;

    // Average resolution time
    let avgResolutionTime: number | null = null;
    const resolvedReports =
      allReports?.filter(
        (r) => r.status === "resolved" && r.created_at && r.resolved_at,
      ) || [];
    if (resolvedReports.length > 0) {
      const totalTime = resolvedReports.reduce((sum, r) => {
        const created = new Date(r.created_at).getTime();
        const resolved = new Date(r.resolved_at!).getTime();
        return sum + (resolved - created);
      }, 0);
      avgResolutionTime = Math.round(
        totalTime / resolvedReports.length / (1000 * 60 * 60),
      ); // hours
    }

    // Recent activities (simplified - last reports)
    const recentActivities = (allReports || []).slice(0, 10).map((r) => ({
      id: r.id,
      type: "report",
      description: `Report created`,
      timestamp: r.created_at,
    }));

    return {
      totalReports,
      totalUsers,
      totalDepartments,
      totalCitizens,
      reportsByStatus,
      reportsByDepartment,
      resolutionRate,
      avgResolutionTime,
      recentActivities,
    };
  } catch (error) {
    console.error("Error fetching admin dashboard stats:", error);
    return null;
  }
}
