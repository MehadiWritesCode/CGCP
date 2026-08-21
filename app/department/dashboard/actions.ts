"use server";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { Database } from "@/types/database.types";
import { sendPushToUser } from "@/lib/push/send";

type ReportStatus = Database["public"]["Enums"]["report_status"];

interface DepartmentStats {
  assignedCount: number;
  inProgressCount: number;
  resolvedCount: number;
  totalCount: number;
  departmentName: string;
  departmentType: string;
  recentReports: Array<{
    id: string;
    title: string;
    sub_category: string;
    status: ReportStatus;
    created_at: string;
    citizen_name: string;
  }>;
  avgResolutionTime: number | null;
  resolutionRate: number | null;
}

export async function getDepartmentStats(): Promise<DepartmentStats | null> {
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
      .select("department_id, role")
      .eq("id", user.id)
      .single();

    if (!profile?.department_id) {
      return null;
    }

    // Get department details
    const { data: department } = await supabase
      .from("departments")
      .select("id, name, type")
      .eq("id", profile.department_id)
      .single();

    if (!department) {
      return null;
    }

    // Get all reports assigned to this department
    const { data: allReports } = await supabase
      .from("reports")
      .select(
        "id, title, sub_category, status, created_at, resolved_at, citizen_id, is_emergency, upvote_count",
      )
      .eq("assigned_dept_id", profile.department_id)
      .order("is_emergency", { ascending: false })
      .order("upvote_count", { ascending: false })
      .order("created_at", { ascending: false });

    // Get citizen names for reports
    const citizenIds = [...new Set(allReports?.map((r) => r.citizen_id) || [])];
    const { data: citizens } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", citizenIds);

    const citizenMap = new Map(citizens?.map((c) => [c.id, c.full_name]) || []);

    // Calculate stats
    const assignedCount =
      allReports?.filter((r) => r.status === "assigned").length || 0;
    const inProgressCount =
      allReports?.filter((r) => r.status === "in_progress").length || 0;
    const resolvedCount =
      allReports?.filter((r) => r.status === "resolved").length || 0;
    const totalCount = allReports?.length || 0;

    // Calculate resolution rate
    const resolutionRate =
      totalCount > 0 ? Math.round((resolvedCount / totalCount) * 100) : 0;

    // Calculate average resolution time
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

    // Get recent reports (last 5)
    const recentReports = (allReports || []).slice(0, 5).map((r) => ({
      id: r.id,
      title: r.title,
      sub_category: r.sub_category || "Unknown",
      status: r.status as ReportStatus,
      created_at: r.created_at,
      citizen_name: citizenMap.get(r.citizen_id) || "Unknown Citizen",
    }));

    return {
      assignedCount,
      inProgressCount,
      resolvedCount,
      totalCount,
      departmentName: department.name,
      departmentType: department.type,
      recentReports,
      avgResolutionTime,
      resolutionRate,
    };
  } catch (error) {
    console.error("Error fetching department stats:", error);
    return null;
  }
}

export async function updateReportStatus(
  reportId: string,
  newStatus: ReportStatus,
  note?: string,
) {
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
      throw new Error("Not authenticated");
    }

    // Get current report status
    const { data: report } = await supabase
      .from("reports")
      .select("status")
      .eq("id", reportId)
      .single();

    if (!report) {
      throw new Error("Report not found");
    }

    const oldStatus = report.status;

    // Update report status
    const { error: updateError } = await supabase
      .from("reports")
      .update({
        status: newStatus,
        updated_at: new Date().toISOString(),
        resolved_at: newStatus === "resolved" ? new Date().toISOString() : null,
      })
      .eq("id", reportId);

    if (updateError) throw updateError;

    // Add timeline entry
    const { error: timelineError } = await supabase
      .from("report_updates")
      .insert({
        report_id: reportId,
        old_status: oldStatus as ReportStatus,
        new_status: newStatus,
        note: note || null,
        updated_by: user.id,
        is_public: true,
      });

    if (timelineError) throw timelineError;

    // Get report to notify citizen
    const { data: reportData } = await supabase
      .from("reports")
      .select("citizen_id, title")
      .eq("id", reportId)
      .single();

    if (reportData) {
      // Send notification to citizen
      const notificationTitle = `আপনার রিপোর্ট আপডেট হয়েছে`;
      const statusMap: Record<ReportStatus, string> = {
        pending: "অপেক্ষায় আছে",
        ai_rejected: "বাতিল হয়েছে",
        ai_verified: "যাচাই করা হয়েছে",
        assigned: "নির্ধারিত",
        in_progress: "চলমান",
        resolved: "সমাধান হয়েছে",
        closed: "বন্ধ",
        reopened: "পুনরায় খোলা",
      };

      const { error: notifError } = await supabase
        .from("notifications")
        .insert({
          user_id: reportData.citizen_id,
          title: notificationTitle,
          body: `আপনার "${reportData.title}" রিপোর্ট এখন ${statusMap[newStatus]}।`,
          type: "report_updated",
          report_id: reportId,
        });

      if (notifError) {
        console.error(
          "[department/dashboard] Failed to insert citizen notification:",
          notifError.message,
        );
      }

      if (!notifError) {
        await sendPushToUser(reportData.citizen_id, {
          title: notificationTitle,
          body: `আপনার "${reportData.title}" রিপোর্ট এখন ${statusMap[newStatus]}।`,
          url: `/report/${reportId}`,
        });
      }
    }

    return { success: true, message: "স্থিতি সফলভাবে আপডেট করা হয়েছে" };
  } catch (error) {
    console.error("Error updating report status:", error);
    return { success: false, message: "স্থিতি আপডেট ব্যর্থ হয়েছে" };
  }
}
