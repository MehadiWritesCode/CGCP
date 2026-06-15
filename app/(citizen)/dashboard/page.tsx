import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import {
  getDashboardProfile,
  getDashboardReports,
  getDashboardStats,
} from "@/lib/queries/citizen/dashboard";
import { Topbar } from "@/components/citizen/Topbar";
import { DashboardContent } from "@/components/citizen/dashboard/DashboardContent";

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const profile = await getDashboardProfile(user.id);

  if (!profile?.is_profile_complete) redirect("/profile/complete");

  const [reports, stats] = await Promise.all([
    getDashboardReports(user.id),
    getDashboardStats(user.id),
  ]);

  return (
    <div className="flex flex-col min-h-screen pb-14 md:pb-0">
      <Topbar title="ড্যাশবোর্ড" userName={profile.full_name} />
      <DashboardContent profile={profile} reports={reports} stats={stats} />
    </div>
  );
}
