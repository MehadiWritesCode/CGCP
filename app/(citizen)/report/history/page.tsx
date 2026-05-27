import { createClient } from "@/lib/supabase/server";
import { Topbar } from "@/components/layout/citizen/Topbar";
import { redirect } from "next/navigation";
import Link from "next/link";
import {
  FilePlus,
  ChevronRight,
  AlertTriangle,
  EyeOff,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const statusConfig: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  pending: {
    label: "অপেক্ষমান",
    color: "text-yellow-700",
    bg: "bg-yellow-100",
  },
  ai_verified: {
    label: "AI যাচাইকৃত",
    color: "text-blue-700",
    bg: "bg-blue-100",
  },
  ai_rejected: {
    label: "প্রত্যাখ্যাত",
    color: "text-red-700",
    bg: "bg-red-100",
  },
  assigned: { label: "নিযুক্ত", color: "text-purple-700", bg: "bg-purple-100" },
  in_progress: {
    label: "চলমান",
    color: "text-orange-700",
    bg: "bg-orange-100",
  },
  resolved: {
    label: "সমাধান হয়েছে",
    color: "text-green-700",
    bg: "bg-green-100",
  },
  closed: { label: "বন্ধ", color: "text-gray-600", bg: "bg-gray-100" },
  reopened: { label: "পুনরায় খোলা", color: "text-red-700", bg: "bg-red-100" },
};

const categoryLabel: Record<string, string> = {
  road_damage: "রাস্তার ক্ষতি",
  power_outage: "বিদ্যুৎ বিভ্রাট",
  water_supply: "পানি সরবরাহ",
  crime: "অপরাধ",
  emergency: "জরুরি অবস্থা",
  garbage: "ময়লা আবর্জনা",
  drainage: "ড্রেনেজ সমস্যা",
  street_light: "রাস্তার আলো",
  public_property: "সরকারি সম্পদ",
  fire: "আগুন",
  health_hazard: "স্বাস্থ্য ঝুঁকি",
  other: "অন্যান্য",
};

const categoryEmoji: Record<string, string> = {
  road_damage: "🛣️",
  power_outage: "⚡",
  water_supply: "💧",
  crime: "🚨",
  emergency: "🆘",
  garbage: "🗑️",
  drainage: "🌊",
  street_light: "💡",
  public_property: "🏛️",
  fire: "🔥",
  health_hazard: "⚕️",
  other: "📋",
};

export default async function ReportHistoryPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, total_reports")
    .eq("id", user.id)
    .single();

  const { data: reports } = await supabase
    .from("reports")
    .select(
      "id, title, status, category, created_at, address, is_emergency, is_anonymous, upvote_count, view_count",
    )
    .eq("citizen_id", user.id)
    .order("created_at", { ascending: false });

  const total = reports?.length ?? 0;
  const resolved = reports?.filter((r) => r.status === "resolved").length ?? 0;
  const pending =
    reports?.filter((r) =>
      ["pending", "ai_verified", "assigned", "in_progress"].includes(r.status),
    ).length ?? 0;

  return (
    <div className="flex flex-col min-h-screen pb-20 md:pb-0">
      <Topbar title="আমার রিপোর্ট" userName={profile?.full_name} />

      <main className="flex-1 px-4 md:px-6 py-6 max-w-3xl w-full mx-auto space-y-5">
        {/* Stats */}
        <div className="grid grid-cols-3 gap-3">
          {[
            { label: "মোট", value: total, color: "text-gray-800" },
            { label: "অপেক্ষমান", value: pending, color: "text-yellow-600" },
            { label: "সমাধান", value: resolved, color: "text-green-600" },
          ].map((s) => (
            <div
              key={s.label}
              className="bg-white rounded-xl border border-gray-100 p-4 text-center"
            >
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* New Report Button */}
        <Link href="/report/new">
          <Button className="w-full h-11 bg-green-600 hover:bg-green-700 text-white gap-2">
            <FilePlus className="w-4 h-4" />
            নতুন রিপোর্ট করুন
          </Button>
        </Link>

        {/* Reports List */}
        <div className="bg-white rounded-xl border border-gray-100">
          <div className="px-4 py-3.5 border-b border-gray-100 flex items-center justify-between">
            <h2 className="font-semibold text-gray-800 text-sm">
              সব রিপোর্ট ({total}টি)
            </h2>
          </div>

          {!reports || reports.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-3">
                <Search className="w-6 h-6 text-gray-300" />
              </div>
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
                const status = statusConfig[report.status] ?? {
                  label: report.status,
                  color: "text-gray-600",
                  bg: "bg-gray-100",
                };
                return (
                  <Link
                    key={report.id}
                    href={`/report/${report.id}`}
                    className="flex items-center gap-3 px-4 py-4 hover:bg-gray-50 transition-colors"
                  >
                    {/* Category Icon */}
                    <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center shrink-0 text-xl">
                      {categoryEmoji[report.category] ?? "📋"}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {report.title}
                        </p>
                        {report.is_emergency && (
                          <AlertTriangle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                        )}
                        {report.is_anonymous && (
                          <EyeOff className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                        )}
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs text-gray-400">
                          {categoryLabel[report.category] ?? report.category}
                        </span>
                        {report.address && (
                          <>
                            <span className="text-gray-200">•</span>
                            <span className="text-xs text-gray-400 truncate max-w-32">
                              {report.address}
                            </span>
                          </>
                        )}
                        <span className="text-gray-200">•</span>
                        <span className="text-xs text-gray-400">
                          {new Date(report.created_at).toLocaleDateString(
                            "bn-BD",
                          )}
                        </span>
                      </div>
                    </div>

                    {/* Status + Arrow */}
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium ${status.bg} ${status.color}`}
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
