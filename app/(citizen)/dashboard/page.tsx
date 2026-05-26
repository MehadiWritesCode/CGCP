import { createClient } from "@/lib/supabase/server";
import { Topbar } from "@/components/layout/citizen/Topbar";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  FileText,
  Clock,
  CheckCircle,
  AlertTriangle,
  FilePlus,
  ChevronRight,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const statusLabel: Record<string, { label: string; color: string }> = {
  pending: { label: "অপেক্ষমান", color: "bg-yellow-100 text-yellow-700" },
  ai_verified: { label: "AI যাচাইকৃত", color: "bg-blue-100 text-blue-700" },
  ai_rejected: { label: "প্রত্যাখ্যাত", color: "bg-red-100 text-red-700" },
  assigned: { label: "নিযুক্ত", color: "bg-purple-100 text-purple-700" },
  in_progress: { label: "চলমান", color: "bg-orange-100 text-orange-700" },
  resolved: { label: "সমাধান হয়েছে", color: "bg-green-100 text-green-700" },
  closed: { label: "বন্ধ", color: "bg-gray-100 text-gray-600" },
  reopened: { label: "পুনরায় খোলা", color: "bg-red-100 text-red-700" },
};

const categoryLabel: Record<string, string> = {
  road_damage: "রাস্তার ক্ষতি",
  power_outage: "বিদ্যুৎ বিভ্রাট",
  water_supply: "পানি সরবরাহ",
  crime: "অপরাধ",
  emergency: "জরুরি",
  garbage: "ময়লা",
  drainage: "ড্রেনেজ",
  street_light: "রাস্তার আলো",
  public_property: "সরকারি সম্পদ",
  fire: "আগুন",
  health_hazard: "স্বাস্থ্য ঝুঁকি",
  other: "অন্যান্য",
};

export default async function DashboardPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  // Profile
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, total_reports, is_profile_complete, district")
    .eq("id", user.id)
    .single();

  if (!profile?.is_profile_complete) redirect("/profile/complete");

  // Reports
  const { data: reports } = await supabase
    .from("reports")
    .select("id, title, status, category, created_at, district, is_emergency")
    .eq("citizen_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5);

  // Stats
  const total = profile.total_reports ?? 0;
  const resolved = reports?.filter((r) => r.status === "resolved").length ?? 0;
  const pending =
    reports?.filter((r) =>
      ["pending", "ai_verified", "assigned", "in_progress"].includes(r.status),
    ).length ?? 0;
  const emergency = reports?.filter((r) => r.is_emergency).length ?? 0;

  const firstName = profile.full_name?.split(" ")[0] ?? "নাগরিক";

  return (
    <div className="flex flex-col min-h-screen pb-20 md:pb-0">
      <Topbar title="ড্যাশবোর্ড" userName={profile.full_name} />

      <main className="flex-1 px-4 md:px-6 py-6 space-y-6 max-w-5xl w-full mx-auto">
        {/* Welcome */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">
              স্বাগতম, {firstName} 👋
            </h2>
            <p className="text-sm text-gray-500 mt-0.5 flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" />
              {profile.district ?? "অবস্থান অজানা"}
            </p>
          </div>
          <Link href="/report/new">
            <Button className="bg-green-600 hover:bg-green-700 text-white gap-2 h-10">
              <FilePlus className="w-4 h-4" />
              নতুন রিপোর্ট করুন
            </Button>
          </Link>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            {
              label: "মোট রিপোর্ট",
              value: total,
              icon: FileText,
              color: "text-blue-600",
              bg: "bg-blue-50",
            },
            {
              label: "অপেক্ষমান",
              value: pending,
              icon: Clock,
              color: "text-yellow-600",
              bg: "bg-yellow-50",
            },
            {
              label: "সমাধান হয়েছে",
              value: resolved,
              icon: CheckCircle,
              color: "text-green-600",
              bg: "bg-green-50",
            },
            {
              label: "জরুরি",
              value: emergency,
              icon: AlertTriangle,
              color: "text-red-600",
              bg: "bg-red-50",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white rounded-xl border border-gray-100 p-4 flex items-center gap-3"
            >
              <div className={`${stat.bg} p-2.5 rounded-lg`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-xl border border-gray-100 p-4">
          <h3 className="font-semibold text-gray-800 mb-3 text-sm">
            দ্রুত সেবা
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              {
                label: "হাসপাতাল খুঁজুন",
                href: "/services/hospitals",
                emoji: "🏥",
              },
              { label: "জরুরি সেবা", href: "/services/emergency", emoji: "🚨" },
              { label: "AI চ্যাটবট", href: "/chatbot", emoji: "🤖" },
              {
                label: "অভিযোগ করুন",
                href: "/services/complaints",
                emoji: "📝",
              },
            ].map((action) => (
              <Link
                key={action.href}
                href={action.href}
                className="flex flex-col items-center gap-2 p-3 rounded-lg border border-gray-100 hover:border-green-200 hover:bg-green-50 transition-all text-center"
              >
                <span className="text-2xl">{action.emoji}</span>
                <span className="text-xs text-gray-600 font-medium">
                  {action.label}
                </span>
              </Link>
            ))}
          </div>
        </div>

        {/* Recent Reports */}
        <div className="bg-white rounded-xl border border-gray-100">
          <div className="flex items-center justify-between px-4 py-3.5 border-b border-gray-100">
            <h3 className="font-semibold text-gray-800 text-sm">
              সাম্প্রতিক রিপোর্ট
            </h3>
            <Link
              href="/report/history"
              className="text-xs text-green-600 hover:underline flex items-center gap-0.5"
            >
              সব দেখুন <ChevronRight className="w-3 h-3" />
            </Link>
          </div>

          {!reports || reports.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-10 h-10 text-gray-200 mx-auto mb-3" />
              <p className="text-sm text-gray-400">এখনো কোনো রিপোর্ট নেই</p>
              <Link href="/report/new">
                <Button
                  variant="outline"
                  className="mt-4 text-sm text-green-600 border-green-200"
                >
                  প্রথম রিপোর্ট করুন
                </Button>
              </Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {reports.map((report) => {
                const status = statusLabel[report.status] ?? {
                  label: report.status,
                  color: "bg-gray-100 text-gray-600",
                };
                return (
                  <Link
                    key={report.id}
                    href={`/report/${report.id}`}
                    className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {report.title}
                        </p>
                        {report.is_emergency && (
                          <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-medium shrink-0">
                            জরুরি
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1 flex-wrap">
                        <span className="text-xs text-gray-400">
                          {categoryLabel[report.category] ?? report.category}
                        </span>
                        <span className="text-gray-200">•</span>
                        <span className="text-xs text-gray-400">
                          {new Date(report.created_at).toLocaleDateString(
                            "bn-BD",
                          )}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${status.color}`}
                      >
                        {status.label}
                      </span>
                      <ChevronRight className="w-4 h-4 text-gray-300" />
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
