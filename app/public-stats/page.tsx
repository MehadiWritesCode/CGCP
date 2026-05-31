// app/public-stats/page.tsx

import Link from "next/link";
import { getPublicStats } from "./actions";
import { CoreStatsGrid } from "@/components/public-stats/CoreStatsGrid";
import {
  MonthlyTrendPanel,
  EmergencyPanel,
} from "@/components/public-stats/TrendPanels";
import {
  ParentCategoryBreakdown,
  TopCategoriesChart,
} from "@/components/public-stats/CategoryCharts";
import {
  DivisionChart,
  DistrictChart,
  UpazilaChart,
} from "@/components/public-stats/GeoCharts";

// Revalidate every 5 minutes — live-ish without hammering the DB on every hit
export const revalidate = 300;

export default async function PublicStatsPage() {
  const stats = await getPublicStats();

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
        <div className="grid md:grid-cols-2 gap-4">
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

        {/* Parent category breakdown */}
        <ParentCategoryBreakdown
          parentCounts={stats.parentCounts}
          total={stats.total}
        />

        {/* Top 10 sub-categories */}
        <TopCategoriesChart
          topCategories={stats.topCategories}
          total={stats.total}
        />

        {/* Division */}
        <DivisionChart topDivisions={stats.topDivisions} />

        {/* District + Upazila */}
        <div className="grid md:grid-cols-2 gap-4">
          <DistrictChart topDistricts={stats.topDistricts} />
          <UpazilaChart topUpazilas={stats.topUpazilas} total={stats.total} />
        </div>

        {/* Footer note */}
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
