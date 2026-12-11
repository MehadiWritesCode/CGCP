import "server-only";

import { createClient } from "@/lib/supabase/server";

export interface AdminAnalyticsData {
  kpis: {
    totalReports: number;
    resolutionRate: number;
    avgResolutionHours: number | null;
    emergencyCount: number;
    totalComplaints: number;
    pendingComplaints: number;
    resolvedComplaints: number;
  };
  statusCounts: Record<string, number>;
  categoryBreakdown: { category: string; count: number }[];
  departmentPerformance: {
    name: string;
    assigned: number;
    resolved: number;
    rate: number;
  }[];
  districtBreakdown: { district: string; count: number }[];
  aiStats: { aiVerified: number; aiRejected: number; aiPending: number };
  userEngagement: {
    totalUsers: number;
    totalCitizens: number;
    activeLast7Days: number;
    totalUpvotes: number;
    registrationTrendData: { month: string; count: number }[];
  };
  reportTrend: { date: string; total: number; resolved: number }[];
}

export async function getAdminAnalytics(): Promise<AdminAnalyticsData | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("fn_admin_analytics");

  if (error) {
    console.error("fn_admin_analytics error:", error.message);
    return null;
  }

  return (data as unknown as AdminAnalyticsData | null) ?? null;
}
