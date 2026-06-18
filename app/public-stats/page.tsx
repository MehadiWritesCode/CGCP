// app/public-stats/page.tsx

import Link from "next/link";
import { getPublicStats } from "./actions";
import { CoreStatsGrid } from "@/components/public-stats/CoreStatsGrid";
import {
  MonthlyTrendPanel,
  EmergencyPanel,
} from "@/components/public-stats/TrendPanels";
import { HistoricalTrendChart } from "@/components/public-stats/HistoricalTrendChart";
import { AIVerificationPanel } from "@/components/public-stats/AiVerificationPanel";
import { DepartmentPerformance } from "@/components/public-stats/DepartmentPerformance";
import { ComplaintsPanel } from "@/components/public-stats/ComplaintsPanel";
import {
  ParentCategoryBreakdown,
  TopCategoriesChart,
} from "@/components/public-stats/CategoryCharts";
import {
  DivisionChart,
  DistrictChart,
  UpazilaChart,
} from "@/components/public-stats/GeoCharts";
import { ArrowLeft } from "lucide-react";

export const revalidate = 300;

export default async function PublicStatsPage() {
  const stats = await getPublicStats();

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-6xl mx-auto flex items-center gap-3 px-4 md:px-6 h-14">
          <Link
            href="/"
            className="w-8 h-8 rounded-lg border border-gray-200 flex items-center justify-center hover:bg-gray-50 transition-colors shrink-0"
            aria-label="হোম"
          >
            <ArrowLeft className="w-4 h-4 text-gray-500" />
          </Link>
          <div className="flex-1">
            <span className="font-semibold text-gray-800 text-sm">
              নাগরিক রিপোর্ট পরিসংখ্যান
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span className="text-[11px] text-gray-400">লাইভ ডেটা</span>
          </div>
        </div>
      </nav>

      <main className="max-w-6xl mx-auto py-4 md:py-8 md:px-6 space-y-3 md:space-y-5">
        {/* Page header — has px on mobile */}
        <div className="px-4 md:px-0 pb-2 border-b border-gray-200">
          <h1 className="text-base md:text-xl font-bold text-gray-900">
            রিপোর্ট পরিসংখ্যান
          </h1>
          <p className="text-xs text-gray-400 mt-0.5">
            CGCP প্ল্যাটফর্মে দাখিলকৃত সকল নাগরিক রিপোর্টের তথ্য
          </p>
        </div>

        {/* Core Stats — edge-to-edge mobile */}
        <CoreStatsGrid
          stats={{
            total: stats.total,
            resolved: stats.resolved,
            pending: stats.pending,
            resolutionRate: stats.resolutionRate,
            avgResolutionHours: stats.avgResolutionHours,
            totalUsers: stats.totalUsers,
            thisMonthTotal: stats.thisMonthTotal,
          }}
        />

        {/* Trend + Emergency */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5">
          <MonthlyTrendPanel
            stats={{
              thisMonthTotal: stats.thisMonthTotal,
              thisMonthResolved: stats.thisMonthResolved,
              lastMonthTotal: stats.lastMonthTotal,
              resolutionTrend: stats.resolutionTrend,
            }}
          />
          <EmergencyPanel
            stats={{ emergency: stats.emergency, total: stats.total }}
          />
        </div>

        {/* Historical trend — long-term context from analytics_snapshots */}
        <HistoricalTrendChart historicalTrend={stats.historicalTrend} />

        {/* Section label: accountability */}
        <div className="px-4 md:px-0 pt-2">
          <h2 className="text-sm font-semibold text-gray-500">
            স্বচ্ছতা ও জবাবদিহিতা
          </h2>
        </div>

        {/* AI verification + Department performance */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5">
          <AIVerificationPanel aiStats={stats.aiStats} total={stats.total} />
          <DepartmentPerformance topDepartments={stats.topDepartments} />
        </div>

        {/* Complaints against departments */}
        <ComplaintsPanel complaintStats={stats.complaintStats} />

        {/* Parent category */}
        <ParentCategoryBreakdown
          parentCounts={stats.parentCounts}
          total={stats.total}
        />

        {/* Top sub-categories */}
        <TopCategoriesChart
          topCategories={stats.topCategories}
          total={stats.total}
        />

        {/* Division */}
        <DivisionChart topDivisions={stats.topDivisions} />

        {/* District + Upazila */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5">
          <DistrictChart topDistricts={stats.topDistricts} />
          <UpazilaChart topUpazilas={stats.topUpazilas} total={stats.total} />
        </div>

        {/* Footer note */}
        <div className="mx-4 md:mx-0 border border-gray-200 rounded-xl p-4 text-center bg-white">
          <p className="text-xs text-gray-400">
            এই পরিসংখ্যান স্বয়ংক্রিয়ভাবে হালনাগাদ হয়। মিথ্যা তথ্য দাখিল আইনত
            দণ্ডনীয়।
          </p>
          <div className="flex items-center justify-center gap-6 mt-3">
            <Link
              href="/register"
              className="text-xs text-gray-500 hover:text-gray-800 hover:underline"
            >
              নিবন্ধন করুন
            </Link>
            <Link
              href="/chatbot"
              className="text-xs text-gray-500 hover:text-gray-800 hover:underline"
            >
              AI সহায়তা
            </Link>
            <Link
              href="/"
              className="text-xs text-gray-500 hover:text-gray-800 hover:underline"
            >
              হোমপেজ
            </Link>
          </div>
        </div>

        <div className="h-4" />
      </main>

      <footer className="border-t border-gray-200 py-5 text-center text-[11px] text-gray-400">
        © ২০২৪ CGCP — নাগরিক সরকার সংযোগ প্ল্যাটফর্ম | বাংলাদেশ সরকার
      </footer>
    </div>
  );
}
