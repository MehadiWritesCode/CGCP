/*
 * CGCP - Citizen-Government Connect Platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

// app/public-stats/page.tsx

import Link from "next/link";
import Image from "next/image";
import { getPublicStats } from "./actions";
import LanguageToggle from "@/components/layout/LanguageToggle";
import { getLocale, getT } from "@/lib/i18n/server";
import { currentYear } from "@/lib/i18n/translate";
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
import {
  ArrowLeft,
  Bot,
  ArrowRight,
  ShieldCheck,
  BarChart3,
  UserPlus,
  Home,
} from "lucide-react";

export const revalidate = 300;

// Small reusable section heading with an accent bar
function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="px-4 md:px-0 pt-3 flex items-center gap-3">
      <span className="w-1 h-8 rounded-full bg-gradient-to-b from-green-500 to-emerald-600" />
      <div>
        <h2 className="text-sm md:text-base font-bold text-gray-800">
          {title}
        </h2>
        {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  );
}

export default async function PublicStatsPage() {
  const [stats, t, locale] = await Promise.all([
    getPublicStats(),
    getT(),
    getLocale(),
  ]);

  return (
    <div className="relative min-h-screen overflow-hidden bg-gradient-to-b from-green-50/70 via-gray-50 to-gray-50">
      {/* Soft decorative glows */}
      <div className="pointer-events-none absolute -left-32 top-24 w-96 h-96 rounded-full bg-green-100/60 blur-3xl" />
      <div className="pointer-events-none absolute -right-32 top-[40rem] w-96 h-96 rounded-full bg-emerald-100/50 blur-3xl" />

      {/* Navbar */}
      <nav className="relative bg-white/85 backdrop-blur-xl border-b border-green-100 sticky top-0 z-20">
        <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-green-500 via-emerald-400 to-green-600" />
        <div className="max-w-6xl mx-auto flex items-center gap-3 px-4 md:px-6 h-14 md:h-16">
          <Link
            href="/"
            className="w-9 h-9 rounded-full border border-green-200 bg-white flex items-center justify-center hover:bg-green-50 hover:border-green-300 transition-colors shrink-0"
            aria-label={t("ps.home")}
          >
            <ArrowLeft className="w-4 h-4 text-green-700" />
          </Link>

          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 rounded-lg overflow-hidden bg-green-50 ring-1 ring-green-100">
              <Image
                src="/logo.png"
                alt="CGCP Logo"
                width={32}
                height={32}
                className="w-full h-full object-cover"
              />
            </div>
            <span className="hidden sm:block font-bold text-gray-900 text-sm">
              CGCP
            </span>
          </Link>

          <div className="flex-1 min-w-0">
            <span className="block truncate font-semibold text-gray-800 text-sm">
              {t("ps.navTitle")}
            </span>
          </div>

          <LanguageToggle className="shrink-0" />

          <div className="flex items-center gap-1.5 shrink-0 rounded-full bg-green-50 border border-green-200 px-3 py-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
            <span className="hidden sm:inline text-[11px] font-medium text-green-700">
              {t("ps.live")}
            </span>
          </div>
        </div>
      </nav>

      <main className="relative max-w-6xl mx-auto py-4 md:py-8 md:px-6 space-y-3 md:space-y-5">
        {/* Page header banner */}
        <div className="mx-4 md:mx-0 relative overflow-hidden rounded-2xl bg-gradient-to-br from-green-50 via-white to-emerald-50 border border-green-100 px-5 py-6 md:px-8 md:py-8">
          <div className="pointer-events-none absolute -right-10 -top-12 w-56 h-56 rounded-full bg-green-100/70" />
          <div
            className="pointer-events-none absolute right-0 bottom-0 w-1/2 h-full opacity-40"
            style={{
              backgroundImage:
                "radial-gradient(circle, #86efac 1px, transparent 1px)",
              backgroundSize: "16px 16px",
              maskImage: "linear-gradient(to left, black, transparent 80%)",
              WebkitMaskImage:
                "linear-gradient(to left, black, transparent 80%)",
            }}
          />
          <div className="relative flex items-start gap-4">
            <div className="hidden sm:flex w-12 h-12 rounded-2xl bg-green-600 items-center justify-center shadow-md shadow-green-200 shrink-0">
              <BarChart3 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg md:text-2xl font-bold text-gray-900">
                {t("ps.title")}
              </h1>
              <p className="text-xs md:text-sm text-gray-600 mt-1 max-w-xl">
                {t("ps.intro")}
              </p>
            </div>
          </div>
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
        <SectionTitle
          title={t("ps.sec.accountability")}
          subtitle={t("ps.sec.accountabilitySub")}
        />

        {/* AI verification + Department performance */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-5">
          <AIVerificationPanel aiStats={stats.aiStats} total={stats.total} />
          <DepartmentPerformance topDepartments={stats.topDepartments} />
        </div>

        {/* Complaints against departments */}
        <ComplaintsPanel complaintStats={stats.complaintStats} />

        {/* Section label: category and location */}
        <SectionTitle
          title={t("ps.sec.area")}
          subtitle={t("ps.sec.areaSub")}
        />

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

        {/* Call to action */}
        <div className="mx-4 md:mx-0 relative overflow-hidden rounded-2xl bg-gradient-to-br from-green-50 via-white to-emerald-50 border border-green-100 p-5 md:p-8 text-center">
          <div className="pointer-events-none absolute -left-10 -bottom-12 w-48 h-48 rounded-full bg-green-100/70" />
          <div className="pointer-events-none absolute -right-10 -top-12 w-48 h-48 rounded-full bg-emerald-100/70" />

          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full bg-white border border-green-200 px-3 py-1 text-[11px] font-medium text-green-700 mb-3">
              <ShieldCheck className="w-3.5 h-3.5" />
              {t("ps.cta.auto")}
            </div>
            <h3 className="text-base md:text-lg font-bold text-gray-900">
              {t("ps.cta.title")}
            </h3>
            <p className="text-xs md:text-sm text-gray-600 mt-1.5">
              {t("ps.cta.sub")}
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5 mt-5">
              <Link href="/register" className="w-full sm:w-auto">
                <span className="group inline-flex w-full sm:w-auto items-center justify-center gap-2 h-11 px-6 rounded-full text-sm font-semibold text-white bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 shadow-md shadow-green-600/25 transition-all">
                  <UserPlus className="w-4 h-4" />
                  {t("ps.cta.register")}
                  <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
              <Link href="/chatbot" className="w-full sm:w-auto">
                <span className="inline-flex w-full sm:w-auto items-center justify-center gap-2 h-11 px-5 rounded-full text-sm font-medium text-green-700 bg-white border border-green-200 hover:bg-green-50 hover:border-green-300 shadow-sm transition-all">
                  <Bot className="w-4 h-4" />
                  {t("ps.cta.ai")}
                </span>
              </Link>
              <Link href="/" className="w-full sm:w-auto">
                <span className="inline-flex w-full sm:w-auto items-center justify-center gap-2 h-11 px-5 rounded-full text-sm font-medium text-gray-700 bg-white border border-gray-200 hover:text-green-700 hover:border-green-300 shadow-sm transition-all">
                  <Home className="w-4 h-4" />
                  {t("ps.cta.home")}
                </span>
              </Link>
            </div>

            <p className="text-[11px] text-gray-400 mt-5">
              {t("ps.cta.warning")}
            </p>
          </div>
        </div>

        <div className="h-4" />
      </main>

      <footer className="relative border-t border-green-100 bg-white/70 backdrop-blur py-5 text-center text-[11px] text-gray-400">
        {t("footer.copy", { year: currentYear(locale) })}
      </footer>
    </div>
  );
}
