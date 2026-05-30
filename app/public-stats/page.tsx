import { createClient } from "@/lib/supabase/client";
import Link from "next/link";
import {
  FileText,
  CheckCircle,
  Clock,
  Users,
  AlertTriangle,
  TrendingUp,
  MapPin,
  BarChart3,
} from "lucide-react";

interface ReportRow {
  id: string;
  status: string;
  sub_category: string | null;
  division: string | null;
  district: string | null;
  upazila: string | null;
  union_or_ward: string | null;
  is_emergency: boolean;
  created_at: string;
  resolved_at: string | null;
}

// ── helpers ──────────────────────────────────────────────────
function pct(part: number, total: number) {
  if (!total) return "০%";
  return `${Math.round((part / total) * 100)}%`;
}

function toBanglaNum(n: number) {
  const bn = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(n).replace(/\d/g, (d) => bn[parseInt(d)]);
}

const categoryLabels: Record<string, string> = {
  murder: "হত্যা",
  robbery: "ডাকাতি",
  theft: "চুরি",
  rape: "ধর্ষণ",
  assault: "মারধর",
  threat: "হুমকি",
  kidnapping: "অপহরণ",
  fraud: "প্রতারণা",
  drug: "মাদক",
  vandalism: "ভাঙচুর",
  crime_other: "অন্যান্য অপরাধ",
  road_damage: "রাস্তার ক্ষতি",
  traffic_light: "ট্রাফিক লাইট",
  street_light: "রাস্তার আলো",
  footpath: "ফুটপাথ",
  bridge_damage: "সেতু ক্ষতি",
  drainage: "ড্রেনেজ",
  garbage: "ময়লা",
  public_property: "সরকারি সম্পদ",
  water_supply: "পানি সরবরাহ",
  gas_supply: "গ্যাস",
  urban_other: "অন্যান্য নগর",
  fire: "আগুন",
  flood: "বন্যা",
  accident: "দুর্ঘটনা",
  building_collapse: "ভবন ধস",
  gas_leak: "গ্যাস লিক",
  emergency_other: "অন্যান্য জরুরি",
  health_hazard: "স্বাস্থ্য ঝুঁকি",
  epidemic: "মহামারী",
  hospital_issue: "হাসপাতাল",
  health_other: "অন্যান্য স্বাস্থ্য",
  air_pollution: "বায়ু দূষণ",
  water_pollution: "পানি দূষণ",
  noise_pollution: "শব্দ দূষণ",
  tree_cutting: "গাছ কাটা",
  environment_other: "অন্যান্য পরিবেশ",
  power_outage: "বিদ্যুৎ বিভ্রাট",
  power_other: "অন্যান্য বিদ্যুৎ",
  other: "অন্যান্য",
};

const parentLabels: Record<
  string,
  { label: string; emoji: string; color: string }
> = {
  crime: { label: "অপরাধ", emoji: "🚨", color: "bg-red-500" },
  urban: { label: "নগর সমস্যা", emoji: "🏙️", color: "bg-blue-500" },
  emergency: { label: "জরুরি", emoji: "🆘", color: "bg-orange-500" },
  health: { label: "স্বাস্থ্য", emoji: "🏥", color: "bg-green-500" },
  environment: { label: "পরিবেশ", emoji: "🌿", color: "bg-teal-500" },
  power: { label: "বিদ্যুৎ", emoji: "⚡", color: "bg-yellow-500" },
  other: { label: "অন্যান্য", emoji: "📋", color: "bg-gray-500" },
};

const crimeCategories = [
  "murder",
  "robbery",
  "theft",
  "rape",
  "assault",
  "threat",
  "kidnapping",
  "fraud",
  "drug",
  "vandalism",
  "crime_other",
];

function getParent(category: string): string {
  if (crimeCategories.includes(category)) return "crime";
  if (
    [
      "road_damage",
      "traffic_light",
      "street_light",
      "footpath",
      "bridge_damage",
      "drainage",
      "garbage",
      "public_property",
      "water_supply",
      "gas_supply",
      "urban_other",
    ].includes(category)
  )
    return "urban";
  if (
    [
      "fire",
      "flood",
      "accident",
      "building_collapse",
      "gas_leak",
      "emergency_other",
    ].includes(category)
  )
    return "emergency";
  if (
    ["health_hazard", "epidemic", "hospital_issue", "health_other"].includes(
      category,
    )
  )
    return "health";
  if (
    [
      "air_pollution",
      "water_pollution",
      "noise_pollution",
      "tree_cutting",
      "environment_other",
    ].includes(category)
  )
    return "environment";
  if (["power_outage", "power_other"].includes(category)) return "power";
  return "other";
}

export default async function PublicStatsPage() {
  const supabase = await createClient();

  // Fetch all data in parallel
  const [reportsRes, usersRes, thisMonthRes, lastMonthRes] = await Promise.all([
    supabase
      .from("reports")
      .select(
        "id, status, sub_category, division, district, upazila, union_or_ward, is_emergency, created_at, resolved_at",
      ),
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase
      .from("reports")
      .select("id, status")
      .gte(
        "created_at",
        new Date(
          new Date().getFullYear(),
          new Date().getMonth(),
          1,
        ).toISOString(),
      ),
    supabase
      .from("reports")
      .select("id, status")
      .gte(
        "created_at",
        new Date(
          new Date().getFullYear(),
          new Date().getMonth() - 1,
          1,
        ).toISOString(),
      )
      .lt(
        "created_at",
        new Date(
          new Date().getFullYear(),
          new Date().getMonth(),
          1,
        ).toISOString(),
      ),
  ]);

  const reports = (reportsRes.data ?? []) as unknown as ReportRow[];
  const totalUsers = usersRes.count ?? 0;
  const thisMonth = thisMonthRes.data ?? [];
  const lastMonth = lastMonthRes.data ?? [];

  // Core stats
  const total = reports.length;
  const resolved = reports.filter((r) => r.status === "resolved").length;
  const pending = reports.filter((r) =>
    ["pending", "ai_verified", "assigned", "in_progress"].includes(r.status),
  ).length;
  const emergency = reports.filter((r) => r.is_emergency).length;
  const resolutionRate = total ? Math.round((resolved / total) * 100) : 0;

  // Average resolution time (hours)
  const resolvedWithTime = reports.filter(
    (r) => r.status === "resolved" && r.resolved_at && r.created_at,
  );
  const avgHours = resolvedWithTime.length
    ? Math.round(
        resolvedWithTime.reduce((sum, r) => {
          const diff =
            new Date(r.resolved_at!).getTime() -
            new Date(r.created_at).getTime();
          return sum + diff / (1000 * 60 * 60);
        }, 0) / resolvedWithTime.length,
      )
    : 0;

  // This month vs last month
  const thisMonthResolved = thisMonth.filter(
    (r) => r.status === "resolved",
  ).length;
  const lastMonthResolved = lastMonth.filter(
    (r) => r.status === "resolved",
  ).length;
  const trend = lastMonthResolved
    ? Math.round(
        ((thisMonthResolved - lastMonthResolved) / lastMonthResolved) * 100,
      )
    : 0;

  // Category stats
  const categoryCount: Record<string, number> = {};
  const parentCount: Record<string, number> = {};
  reports.forEach((r) => {
    if (r.sub_category) {
      categoryCount[r.sub_category] = (categoryCount[r.sub_category] ?? 0) + 1;
      const parent = getParent(r.sub_category);
      parentCount[parent] = (parentCount[parent] ?? 0) + 1;
    }
  });

  const topCategories = Object.entries(categoryCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  // Division stats
  const divisionCount: Record<string, { total: number; resolved: number }> = {};
  reports.forEach((r) => {
    if (r.division) {
      if (!divisionCount[r.division])
        divisionCount[r.division] = { total: 0, resolved: 0 };
      divisionCount[r.division].total++;
      if (r.status === "resolved") divisionCount[r.division].resolved++;
    }
  });

  // District stats
  const districtCount: Record<string, { total: number; resolved: number }> = {};
  reports.forEach((r) => {
    if (r.district) {
      if (!districtCount[r.district])
        districtCount[r.district] = { total: 0, resolved: 0 };
      districtCount[r.district].total++;
      if (r.status === "resolved") districtCount[r.district].resolved++;
    }
  });

  // Upazila stats
  const upazilaCount: Record<string, number> = {};
  reports.forEach((r) => {
    if (r.upazila) upazilaCount[r.upazila] = (upazilaCount[r.upazila] ?? 0) + 1;
  });

  const topDivisions = Object.entries(divisionCount).sort(
    (a, b) => b[1].total - a[1].total,
  );
  const topDistricts = Object.entries(districtCount)
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 10);
  const topUpazilas = Object.entries(upazilaCount)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  const maxDivision = Math.max(...topDivisions.map((d) => d[1].total), 1);
  const maxDistrict = Math.max(...topDistricts.map((d) => d[1].total), 1);
  const maxUpazila = Math.max(...topUpazilas.map((d) => d[1]), 1);
  const maxCategory = Math.max(...topCategories.map((c) => c[1]), 1);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100 px-4 md:px-6 py-4 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md bg-green-600 flex items-center justify-center">
              <span className="text-white text-sm font-bold">স</span>
            </div>
            <span className="font-semibold text-gray-800">CGCP</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/chatbot"
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              🤖 AI সহায়তা
            </Link>
            <Link
              href="/login"
              className="text-sm bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors"
            >
              প্রবেশ করুন
            </Link>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-4 md:px-6 py-8 space-y-8">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 border border-green-200 px-3 py-1 rounded-full text-xs font-medium">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
            লাইভ ডেটা
          </div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            নাগরিক রিপোর্ট পরিসংখ্যান
          </h1>
          <p className="text-gray-500 text-sm">
            CGCP প্ল্যাটফর্মের সকল রিপোর্টের স্বচ্ছ পরিসংখ্যান
          </p>
        </div>

        {/* Core Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            {
              label: "মোট রিপোর্ট",
              value: toBanglaNum(total),
              icon: FileText,
              color: "text-blue-600",
              bg: "bg-blue-50",
              sub: `এই মাসে ${toBanglaNum(thisMonth.length)}টি`,
            },
            {
              label: "সমাধানের হার",
              value: `${toBanglaNum(resolutionRate)}%`,
              icon: CheckCircle,
              color: "text-green-600",
              bg: "bg-green-50",
              sub: `${toBanglaNum(resolved)}টি সমাধান হয়েছে`,
            },
            {
              label: "গড় সমাধান সময়",
              value: `${toBanglaNum(avgHours)}ঘণ্টা`,
              icon: Clock,
              color: "text-orange-600",
              bg: "bg-orange-50",
              sub: `${toBanglaNum(pending)}টি অপেক্ষমান`,
            },
            {
              label: "নিবন্ধিত নাগরিক",
              value: toBanglaNum(totalUsers),
              icon: Users,
              color: "text-purple-600",
              bg: "bg-purple-50",
              sub: "মোট ব্যবহারকারী",
            },
          ].map((stat) => (
            <div
              key={stat.label}
              className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3"
            >
              <div
                className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}
              >
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
              </div>
              <div>
                <p className="text-2xl md:text-3xl font-bold text-gray-900">
                  {stat.value}
                </p>
                <p className="text-sm font-medium text-gray-700 mt-0.5">
                  {stat.label}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">{stat.sub}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Trend + Emergency */}
        <div className="grid md:grid-cols-2 gap-4">
          {/* Monthly Trend */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp className="w-4 h-4 text-green-600" />
              <h2 className="font-semibold text-gray-800 text-sm">
                মাসিক তুলনা
              </h2>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">এই মাসে রিপোর্ট</span>
                <span className="font-bold text-gray-900">
                  {toBanglaNum(thisMonth.length)}টি
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">গত মাসে রিপোর্ট</span>
                <span className="font-bold text-gray-900">
                  {toBanglaNum(lastMonth.length)}টি
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">এই মাসে সমাধান</span>
                <span className="font-bold text-green-600">
                  {toBanglaNum(thisMonthResolved)}টি
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                <span className="text-sm text-gray-600">সমাধান পরিবর্তন</span>
                <span
                  className={`font-bold text-sm ${
                    trend >= 0 ? "text-green-600" : "text-red-500"
                  }`}
                >
                  {trend >= 0 ? "↑" : "↓"} {toBanglaNum(Math.abs(trend))}%
                </span>
              </div>
            </div>
          </div>

          {/* Emergency Stats */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              <h2 className="font-semibold text-gray-800 text-sm">
                জরুরি পরিসংখ্যান
              </h2>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">জরুরি রিপোর্ট</span>
                <span className="font-bold text-red-600">
                  {toBanglaNum(emergency)}টি
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">স্বাভাবিক রিপোর্ট</span>
                <span className="font-bold text-gray-900">
                  {toBanglaNum(total - emergency)}টি
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">জরুরি অনুপাত</span>
                <span className="font-bold text-orange-600">
                  {pct(emergency, total)}
                </span>
              </div>
              <div className="pt-2 border-t border-gray-100">
                <div className="flex h-3 rounded-full overflow-hidden bg-gray-100">
                  <div
                    className="bg-red-500 transition-all"
                    style={{ width: pct(emergency, total) }}
                  />
                  <div
                    className="bg-blue-400"
                    style={{ width: pct(total - emergency, total) }}
                  />
                </div>
                <div className="flex items-center gap-3 mt-2 text-xs text-gray-400">
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-red-500 inline-block" />
                    জরুরি
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-2 h-2 rounded-full bg-blue-400 inline-block" />
                    স্বাভাবিক
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Parent Category Breakdown */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-5">
            <BarChart3 className="w-4 h-4 text-green-600" />
            <h2 className="font-semibold text-gray-800">
              প্রধান বিভাগ অনুযায়ী
            </h2>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-7 gap-3">
            {Object.entries(parentLabels).map(([key, val]) => {
              const count = parentCount[key] ?? 0;
              return (
                <div key={key} className="text-center space-y-2">
                  <div className="text-2xl">{val.emoji}</div>
                  <div className={`text-lg font-bold text-gray-900`}>
                    {toBanglaNum(count)}
                  </div>
                  <div className="text-xs text-gray-500">{val.label}</div>
                  <div className="text-xs font-medium text-green-600">
                    {pct(count, total)}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Categories */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-5">
            <BarChart3 className="w-4 h-4 text-blue-600" />
            <h2 className="font-semibold text-gray-800">
              শীর্ষ ১০ সমস্যার ধরন
            </h2>
          </div>
          {topCategories.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">
              এখনো কোনো রিপোর্ট নেই
            </p>
          ) : (
            <div className="space-y-3">
              {topCategories.map(([cat, count], i) => (
                <div key={cat} className="flex items-center gap-3">
                  <span className="text-xs text-gray-400 w-4 shrink-0">
                    {toBanglaNum(i + 1)}
                  </span>
                  <span className="text-sm text-gray-700 w-32 shrink-0 truncate">
                    {categoryLabels[cat] ?? cat}
                  </span>
                  <div className="flex-1 bg-gray-100 rounded-full h-2.5">
                    <div
                      className="bg-green-500 h-2.5 rounded-full transition-all"
                      style={{ width: `${(count / maxCategory) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs font-medium text-gray-700 w-8 text-right shrink-0">
                    {toBanglaNum(count)}
                  </span>
                  <span className="text-xs text-gray-400 w-10 text-right shrink-0">
                    {pct(count, total)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Division Stats */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-2 mb-5">
            <MapPin className="w-4 h-4 text-purple-600" />
            <h2 className="font-semibold text-gray-800">বিভাগ অনুযায়ী</h2>
          </div>
          {topDivisions.length === 0 ? (
            <p className="text-sm text-gray-400 text-center py-8">ডেটা নেই</p>
          ) : (
            <div className="space-y-4">
              {topDivisions.map(([div, stats]) => (
                <div key={div} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-700">
                      {div}
                    </span>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-gray-500">
                        মোট: {toBanglaNum(stats.total)}
                      </span>
                      <span className="text-green-600">
                        সমাধান: {toBanglaNum(stats.resolved)}
                      </span>
                      <span className="font-medium text-gray-700">
                        {pct(stats.resolved, stats.total)}
                      </span>
                    </div>
                  </div>
                  <div className="flex h-2.5 rounded-full overflow-hidden bg-gray-100">
                    <div
                      className="bg-green-500"
                      style={{
                        width: `${(stats.resolved / maxDivision) * 100}%`,
                      }}
                    />
                    <div
                      className="bg-yellow-400"
                      style={{
                        width: `${((stats.total - stats.resolved) / maxDivision) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
              <div className="flex items-center gap-4 text-xs text-gray-400 pt-1">
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-green-500 inline-block" />
                  সমাধান
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-yellow-400 inline-block" />
                  অপেক্ষমান
                </span>
              </div>
            </div>
          )}
        </div>

        {/* District + Upazila side by side */}
        <div className="grid md:grid-cols-2 gap-4">
          {/* Top Districts */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-4 h-4 text-blue-600" />
              <h2 className="font-semibold text-gray-800 text-sm">
                শীর্ষ ১০ জেলা
              </h2>
            </div>
            {topDistricts.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-6">ডেটা নেই</p>
            ) : (
              <div className="space-y-2.5">
                {topDistricts.map(([dist, stats], i) => (
                  <div key={dist} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-700 flex items-center gap-1.5">
                        <span className="text-gray-400">
                          {toBanglaNum(i + 1)}.
                        </span>
                        {dist}
                      </span>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-gray-500">
                          {toBanglaNum(stats.total)}
                        </span>
                        <span className="text-green-600">
                          {pct(stats.resolved, stats.total)}
                        </span>
                      </div>
                    </div>
                    <div className="flex h-2 rounded-full overflow-hidden bg-gray-100">
                      <div
                        className="bg-blue-500"
                        style={{
                          width: `${(stats.total / maxDistrict) * 100}%`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Top Upazilas */}
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
            <div className="flex items-center gap-2 mb-4">
              <MapPin className="w-4 h-4 text-teal-600" />
              <h2 className="font-semibold text-gray-800 text-sm">
                শীর্ষ ১০ উপজেলা
              </h2>
            </div>
            {topUpazilas.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-6">ডেটা নেই</p>
            ) : (
              <div className="space-y-2.5">
                {topUpazilas.map(([upazila, count], i) => (
                  <div key={upazila} className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-700 flex items-center gap-1.5">
                        <span className="text-gray-400">
                          {toBanglaNum(i + 1)}.
                        </span>
                        {upazila}
                      </span>
                      <div className="flex items-center gap-2 text-xs">
                        <span className="text-gray-500">
                          {toBanglaNum(count)}
                        </span>
                        <span className="text-teal-600">
                          {pct(count, total)}
                        </span>
                      </div>
                    </div>
                    <div className="flex h-2 rounded-full overflow-hidden bg-gray-100">
                      <div
                        className="bg-teal-500"
                        style={{ width: `${(count / maxUpazila) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer Note */}
        <div className="bg-green-50 border border-green-100 rounded-2xl p-5 text-center">
          <p className="text-sm text-green-700 font-medium">
            🔍 এই পরিসংখ্যান সম্পূর্ণ স্বচ্ছ ও রিয়েল-টাইম
          </p>
          <p className="text-xs text-green-600 mt-1">
            CGCP প্ল্যাটফর্মে নিবন্ধিত সকল রিপোর্টের ডেটা থেকে স্বয়ংক্রিয়ভাবে
            তৈরি
          </p>
          <div className="flex items-center justify-center gap-4 mt-3">
            <Link
              href="/register"
              className="text-xs text-green-700 font-medium hover:underline"
            >
              নিবন্ধন করুন →
            </Link>
            <Link
              href="/chatbot"
              className="text-xs text-green-700 font-medium hover:underline"
            >
              AI সহায়তা →
            </Link>
            <Link
              href="/"
              className="text-xs text-green-700 font-medium hover:underline"
            >
              হোমপেজ →
            </Link>
          </div>
        </div>
      </main>

      <footer className="border-t border-gray-100 py-6 text-center text-xs text-gray-400 mt-8">
        © ২০২৪ CGCP — নাগরিক সরকার সংযোগ প্ল্যাটফর্ম | বাংলাদেশ সরকার
      </footer>
    </div>
  );
}
