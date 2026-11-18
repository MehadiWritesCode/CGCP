"use client";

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

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  FileText,
  TrendingUp,
  Clock,
  AlertTriangle,
  MessageSquareWarning,
  Users,
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

const categoryLabels: Record<string, string> = {
  murder: "খুন",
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
  road_damage: "রাস্তা ক্ষতি",
  traffic_light: "ট্রাফিক লাইট",
  street_light: "স্ট্রিট লাইট",
  footpath: "ফুটপাত",
  bridge_damage: "সেতু ক্ষতি",
  drainage: "ড্রেনেজ",
  garbage: "আবর্জনা",
  public_property: "সরকারি সম্পত্তি",
  water_supply: "পানি সরবরাহ",
  gas_supply: "গ্যাস সরবরাহ",
  urban_other: "অন্যান্য নাগরিক",
  fire: "অগ্নিকাণ্ড",
  flood: "বন্যা",
  accident: "দুর্ঘটনা",
  building_collapse: "ভবন ধস",
  gas_leak: "গ্যাস লিক",
  emergency_other: "অন্যান্য জরুরি",
  health_hazard: "স্বাস্থ্য ঝুঁকি",
  epidemic: "মহামারী",
  hospital_issue: "হাসপাতাল সমস্যা",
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

const statusLabels: Record<string, string> = {
  pending: "অপেক্ষায়",
  ai_verified: "AI যাচাইকৃত",
  ai_rejected: "AI বাতিল",
  assigned: "নির্ধারিত",
  in_progress: "চলমান",
  resolved: "সমাধান হয়েছে",
  closed: "বন্ধ",
  reopened: "পুনরায় খোলা",
};

const COLORS = [
  "#16a34a",
  "#2563eb",
  "#ca8a04",
  "#dc2626",
  "#9333ea",
  "#0891b2",
];

interface Props {
  data: {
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
  };
}

export function AnalyticsCharts({ data }: Props) {
  const {
    kpis,
    statusCounts,
    categoryBreakdown,
    departmentPerformance,
    districtBreakdown,
    aiStats,
    userEngagement,
    reportTrend,
  } = data;

  const statusFunnelData = Object.entries(statusCounts).map(
    ([status, count]) => ({
      status: statusLabels[status] ?? status,
      count,
    }),
  );

  const aiPieData = [
    { name: "যাচাইকৃত", value: aiStats.aiVerified },
    { name: "বাতিল", value: aiStats.aiRejected },
    { name: "অপেক্ষমান", value: aiStats.aiPending },
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card className="border-l-4 border-l-blue-600">
          <CardHeader className="pb-1 sm:pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
            <CardTitle className="text-xs sm:text-sm font-medium text-gray-600">
              মোট রিপোর্ট
            </CardTitle>
          </CardHeader>
          <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
            <div className="flex items-baseline justify-between">
              <div className="text-xl sm:text-3xl font-bold text-gray-900">
                {kpis.totalReports}
              </div>
              <FileText className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 shrink-0" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-700">
          <CardHeader className="pb-1 sm:pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
            <CardTitle className="text-xs sm:text-sm font-medium text-gray-600">
              সমাধান হার
            </CardTitle>
          </CardHeader>
          <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
            <div className="flex items-baseline justify-between">
              <div className="text-xl sm:text-3xl font-bold text-gray-900">
                {kpis.resolutionRate}%
              </div>
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5 text-green-700 shrink-0" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-blue-600">
          <CardHeader className="pb-1 sm:pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
            <CardTitle className="text-xs sm:text-sm font-medium text-gray-600">
              গড় সমাধান সময়
            </CardTitle>
          </CardHeader>
          <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
            <div className="flex items-baseline justify-between">
              <div className="text-xl sm:text-3xl font-bold text-gray-900">
                {kpis.avgResolutionHours
                  ? `${kpis.avgResolutionHours}h`
                  : "N/A"}
              </div>
              <Clock className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 shrink-0" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-red-600">
          <CardHeader className="pb-1 sm:pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
            <CardTitle className="text-xs sm:text-sm font-medium text-gray-600">
              জরুরি রিপোর্ট
            </CardTitle>
          </CardHeader>
          <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
            <div className="flex items-baseline justify-between">
              <div className="text-xl sm:text-3xl font-bold text-gray-900">
                {kpis.emergencyCount}
              </div>
              <AlertTriangle className="w-4 h-4 sm:w-5 sm:h-5 text-red-600 shrink-0" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-purple-600">
          <CardHeader className="pb-1 sm:pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
            <CardTitle className="text-xs sm:text-sm font-medium text-gray-600">
              মোট অভিযোগ
            </CardTitle>
          </CardHeader>
          <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
            <div className="flex items-baseline justify-between">
              <div className="text-xl sm:text-3xl font-bold text-gray-900">
                {kpis.totalComplaints}
              </div>
              <MessageSquareWarning className="w-4 h-4 sm:w-5 sm:h-5 text-purple-600 shrink-0" />
            </div>
            <p className="text-[10px] sm:text-xs text-gray-600 mt-1">
              অপেক্ষমান: {kpis.pendingComplaints}
            </p>
          </CardContent>
        </Card>

        <Card className="border-l-4 border-l-green-600">
          <CardHeader className="pb-1 sm:pb-2 px-3 sm:px-6 pt-3 sm:pt-6">
            <CardTitle className="text-xs sm:text-sm font-medium text-gray-600">
              সক্রিয় ব্যবহারকারী
            </CardTitle>
          </CardHeader>
          <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
            <div className="flex items-baseline justify-between">
              <div className="text-xl sm:text-3xl font-bold text-gray-900">
                {userEngagement.activeLast7Days}
              </div>
              <Users className="w-4 h-4 sm:w-5 sm:h-5 text-green-600 shrink-0" />
            </div>
            <p className="text-[10px] sm:text-xs text-gray-600 mt-1">
              গত ৭ দিনে
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Report Trend */}
      <Card>
        <CardHeader className="px-3 sm:px-6 pt-3 sm:pt-6">
          <CardTitle className="text-sm sm:text-base">
            রিপোর্ট প্রবণতা
          </CardTitle>
        </CardHeader>
        <CardContent className="px-1 sm:px-6 pb-3 sm:pb-6">
          <ResponsiveContainer
            width="100%"
            height={220}
            className="sm:!h-[280px]"
          >
            <LineChart
              data={reportTrend}
              margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 9 }}
                interval="preserveStartEnd"
              />
              <YAxis tick={{ fontSize: 10 }} width={30} />
              <Tooltip />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Line
                type="monotone"
                dataKey="total"
                name="মোট"
                stroke="#16a34a"
                strokeWidth={2}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="resolved"
                name="সমাধান"
                stroke="#2563eb"
                strokeWidth={2}
                dot={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Status Funnel */}
        <Card>
          <CardHeader className="px-3 sm:px-6 pt-3 sm:pt-6">
            <CardTitle className="text-sm sm:text-base">
              স্থিতি অনুযায়ী রিপোর্ট
            </CardTitle>
          </CardHeader>
          <CardContent className="px-1 sm:px-6 pb-3 sm:pb-6">
            <ResponsiveContainer
              width="100%"
              height={240}
              className="sm:!h-[280px]"
            >
              <BarChart
                data={statusFunnelData}
                layout="vertical"
                margin={{ left: 10, right: 10 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis
                  dataKey="status"
                  type="category"
                  width={80}
                  tick={{ fontSize: 9 }}
                />
                <Tooltip />
                <Bar dataKey="count" fill="#16a34a" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* AI Verification */}
        <Card>
          <CardHeader className="px-3 sm:px-6 pt-3 sm:pt-6">
            <CardTitle className="text-sm sm:text-base">AI যাচাইকরণ</CardTitle>
          </CardHeader>
          <CardContent className="px-1 sm:px-6 pb-3 sm:pb-6">
            <ResponsiveContainer
              width="100%"
              height={240}
              className="sm:!h-[280px]"
            >
              <PieChart>
                <Pie
                  data={aiPieData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="45%"
                  outerRadius={70}
                  label={{ fontSize: 10 }}
                >
                  {aiPieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Category Breakdown */}
      <Card>
        <CardHeader className="px-3 sm:px-6 pt-3 sm:pt-6">
          <CardTitle className="text-sm sm:text-base">
            ক্যাটাগরি অনুযায়ী রিপোর্ট (শীর্ষ ১০)
          </CardTitle>
        </CardHeader>
        <CardContent className="px-1 sm:px-6 pb-3 sm:pb-6 overflow-x-auto">
          <div className="min-w-[500px] sm:min-w-0">
            <ResponsiveContainer
              width="100%"
              height={280}
              className="sm:!h-[320px]"
            >
              <BarChart
                data={categoryBreakdown.map((c) => ({
                  ...c,
                  label: categoryLabels[c.category] ?? c.category,
                }))}
                margin={{ bottom: 60 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 9 }}
                  angle={-35}
                  textAnchor="end"
                  height={70}
                  interval={0}
                />
                <YAxis tick={{ fontSize: 10 }} width={30} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        {/* Department Performance */}
        <Card>
          <CardHeader className="px-3 sm:px-6 pt-3 sm:pt-6">
            <CardTitle className="text-sm sm:text-base">
              বিভাগ পারফরম্যান্স
            </CardTitle>
          </CardHeader>
          <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
            {departmentPerformance.length === 0 ? (
              <p className="text-sm text-gray-600">কোনো তথ্য নেই</p>
            ) : (
              <div className="space-y-3">
                {departmentPerformance.map((d) => (
                  <div
                    key={d.name}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="text-xs sm:text-sm text-gray-700 truncate flex-1 min-w-0">
                      {d.name}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="w-16 sm:w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-green-600 rounded-full"
                          style={{ width: `${d.rate}%` }}
                        />
                      </div>
                      <span className="font-semibold text-gray-900 w-9 sm:w-10 text-right text-[11px] sm:text-xs">
                        {d.rate}%
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* District Breakdown */}
        <Card>
          <CardHeader className="px-3 sm:px-6 pt-3 sm:pt-6">
            <CardTitle className="text-sm sm:text-base">
              জেলা অনুযায়ী রিপোর্ট (শীর্ষ ১০)
            </CardTitle>
          </CardHeader>
          <CardContent className="px-3 sm:px-6 pb-3 sm:pb-6">
            {districtBreakdown.length === 0 ? (
              <p className="text-sm text-gray-600">কোনো তথ্য নেই</p>
            ) : (
              <div className="space-y-3">
                {districtBreakdown.map((d) => (
                  <div
                    key={d.district}
                    className="flex items-center justify-between gap-2"
                  >
                    <span className="text-xs sm:text-sm text-gray-700 truncate flex-1 min-w-0">
                      {d.district}
                    </span>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="w-16 sm:w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full"
                          style={{
                            width: `${(d.count / districtBreakdown[0].count) * 100}%`,
                          }}
                        />
                      </div>
                      <span className="font-semibold text-gray-900 w-7 sm:w-8 text-right text-[11px] sm:text-xs">
                        {d.count}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* User Engagement */}
      <Card>
        <CardHeader className="px-3 sm:px-6 pt-3 sm:pt-6">
          <CardTitle className="text-sm sm:text-base">
            ব্যবহারকারী নিবন্ধন প্রবণতা
          </CardTitle>
        </CardHeader>
        <CardContent className="px-1 sm:px-6 pb-3 sm:pb-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-4 mb-4 text-sm px-2 sm:px-0">
            <div className="bg-gray-50 rounded-lg p-2.5 sm:p-3">
              <p className="text-gray-500 text-[11px] sm:text-sm">
                মোট ব্যবহারকারী
              </p>
              <p className="text-lg sm:text-xl font-bold text-gray-900">
                {userEngagement.totalUsers}
              </p>
            </div>
            <div className="bg-gray-50 rounded-lg p-2.5 sm:p-3">
              <p className="text-gray-500 text-[11px] sm:text-sm">নাগরিক</p>
              <p className="text-lg sm:text-xl font-bold text-gray-900">
                {userEngagement.totalCitizens}
              </p>
            </div>
            <div className="bg-gray-50 rounded-lg p-2.5 sm:p-3">
              <p className="text-gray-500 text-[11px] sm:text-sm">মোট আপভোট</p>
              <p className="text-lg sm:text-xl font-bold text-gray-900">
                {userEngagement.totalUpvotes}
              </p>
            </div>
            <div className="bg-gray-50 rounded-lg p-2.5 sm:p-3">
              <p className="text-gray-500 text-[11px] sm:text-sm">
                সক্রিয় (৭ দিন)
              </p>
              <p className="text-lg sm:text-xl font-bold text-gray-900">
                {userEngagement.activeLast7Days}
              </p>
            </div>
          </div>
          <ResponsiveContainer
            width="100%"
            height={180}
            className="sm:!h-[220px]"
          >
            <BarChart
              data={userEngagement.registrationTrendData}
              margin={{ left: -20, right: 10 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="month" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} width={30} />
              <Tooltip />
              <Bar
                dataKey="count"
                name="নতুন নিবন্ধন"
                fill="#16a34a"
                radius={[4, 4, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
