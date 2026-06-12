"use server";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { Database } from "@/types/database.types";

type ReportStatus = Database["public"]["Enums"]["report_status"];

interface ReportDetail {
  id: string;
  title: string;
  description: string;
  sub_category: string;
  status: ReportStatus;
  created_at: string;
  updated_at: string;
  is_emergency: boolean;
  is_anonymous: boolean;
  location: {
    address: string;
    division: string;
    district: string;
    upazila: string;
    union_or_ward: string;
  };
  citizen: {
    id: string;
    name: string;
    phone: string | null;
    email: string;
  };
  media: Array<{
    id: string;
    media_type: string;
    public_url: string;
  }>;
  updates: Array<{
    id: string;
    old_status: ReportStatus | null;
    new_status: ReportStatus;
    note: string | null;
    created_at: string;
    updated_by_name: string;
  }>;
  ai_verdict: {
    is_genuine: boolean;
    confidence_score: number;
    verdict: string;
  };
  upvote_count: number;
}

export async function getReportDetail(
  reportId: string,
): Promise<ReportDetail | null> {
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
    // Get report details
    const { data: report } = await supabase
      .from("reports")
      .select("*")
      .eq("id", reportId)
      .single();

    if (!report) {
      return null;
    }

    // Get citizen details
    const { data: citizen } = await supabase
      .from("profiles")
      .select("id, full_name, phone, email")
      .eq("id", report.citizen_id)
      .single();

    // Get media files
    const { data: media } = await supabase
      .from("report_media")
      .select("id, media_type, public_url")
      .eq("report_id", reportId)
      .order("uploaded_at", { ascending: false });

    // Get updates/timeline
    const { data: updates } = await supabase
      .from("report_updates")
      .select("id, old_status, new_status, note, created_at, updated_by")
      .eq("report_id", reportId)
      .order("created_at", { ascending: false });

    // Get updater names
    const updaterIds = [...new Set(updates?.map((u) => u.updated_by) || [])];
    const { data: updaters } = await supabase
      .from("profiles")
      .select("id, full_name")
      .in("id", updaterIds);

    const updaterMap = new Map(updaters?.map((u) => [u.id, u.full_name]) || []);

    // Increment view count
    await supabase.rpc("increment_report_view", { report_id: reportId });

    return {
      id: report.id,
      title: report.title,
      description: report.description,
      sub_category: report.sub_category || "Unknown",
      status: report.status,
      created_at: report.created_at,
      updated_at: report.updated_at,
      is_emergency: report.is_emergency,
      is_anonymous: report.is_anonymous,
      location: {
        address: report.address || "N/A",
        division: report.division || "N/A",
        district: report.district || "N/A",
        upazila: report.upazila || "N/A",
        union_or_ward: report.union_or_ward || "N/A",
      },
      citizen: {
        id: citizen?.id || "",
        name: report.is_anonymous ? "অজ্ঞাত" : citizen?.full_name || "Unknown",
        phone: report.is_anonymous ? null : citizen?.phone,
        email: report.is_anonymous ? "" : citizen?.email || "",
      },
      media: media || [],
      updates: (updates || []).map((u) => ({
        id: u.id,
        old_status: u.old_status,
        new_status: u.new_status,
        note: u.note,
        created_at: u.created_at,
        updated_by_name: updaterMap.get(u.updated_by) || "System",
      })),
      ai_verdict: {
        is_genuine: report.ai_verified || false,
        confidence_score: report.ai_confidence_score || 0,
        verdict: report.ai_verdict || "No verdict available",
      },
      upvote_count: report.upvote_count || 0,
    };
  } catch (error) {
    console.error("Error fetching report detail:", error);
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
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      throw new Error("Not authenticated");
    }

    // Get current status
    const { data: report } = await supabase
      .from("reports")
      .select("status, citizen_id, title")
      .eq("id", reportId)
      .single();

    if (!report) {
      throw new Error("Report not found");
    }

    const oldStatus = report.status;

    // Update status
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

    // Send notification to citizen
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

    await supabase.from("notifications").insert({
      user_id: report.citizen_id,
      title: "আপনার রিপোর্ট আপডেট হয়েছে",
      body: `আপনার "${report.title}" রিপোর্ট এখন ${statusMap[newStatus]}।`,
      type: "report_updated",
      report_id: reportId,
    });

    return {
      success: true,
      message: "স্থিতি সফলভাবে আপডেট করা হয়েছে",
    };
  } catch (error) {
    console.error("Error updating status:", error);
    return {
      success: false,
      message: "স্থিতি আপডেট ব্যর্থ হয়েছে",
    };
  }
}

export async function addReportNote(reportId: string, note: string) {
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

    if (!user) {
      throw new Error("Not authenticated");
    }

    // Get current status
    const { data: report } = await supabase
      .from("reports")
      .select("status")
      .eq("id", reportId)
      .single();

    if (!report) {
      throw new Error("Report not found");
    }

    // Add note as update (without changing status)
    const { error } = await supabase.from("report_updates").insert({
      report_id: reportId,
      old_status: report.status,
      new_status: report.status,
      note: note,
      updated_by: user.id,
      is_public: true,
    });

    if (error) throw error;

    return {
      success: true,
      message: "নোট যোগ করা হয়েছে",
    };
  } catch (error) {
    console.error("Error adding note:", error);
    return {
      success: false,
      message: "নোট যোগ করা ব্যর্থ হয়েছে",
    };
  }
}
