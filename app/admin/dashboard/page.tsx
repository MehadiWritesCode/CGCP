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

import { getAdminDashboardStats } from "./actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  FileText,
  Users,
  Building2,
  TrendingUp,
  Clock,
  AlertCircle,
  MessageSquareWarning,
} from "lucide-react";
import Link from "next/link";

const statusColors: Record<string, string> = {
  pending: "bg-gray-100 text-gray-800",
  assigned: "bg-blue-100 text-blue-800",
  in_progress: "bg-yellow-100 text-yellow-800",
  resolved: "bg-green-100 text-green-800",
  ai_rejected: "bg-red-100 text-red-800",
};

const statusLabels: Record<string, string> = {
  pending: "অপেক্ষায়",
  assigned: "নির্ধারিত",
  in_progress: "চলমান",
  resolved: "সমাধান হয়েছে",
  ai_rejected: "বাতিল",
};

export default async function AdminDashboard() {
  const stats = await getAdminDashboardStats();

  if (!stats) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900">
          অ্যাডমিন অ্যাক্সেস প্রয়োজন
        </h3>
        <p className="text-gray-600 mt-2">আপনার অনুমতি নেই এই পৃষ্ঠায়।</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          অ্যাডমিন ড্যাশবোর্ড
        </h1>
        <p className="text-gray-600 mt-2">প্ল্যাটফর্ম-ব্যাপী সংক্ষিপ্তসার</p>
      </div>

      {/* Key Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Total Reports */}
        <Card className="border-l-4 border-l-blue-600">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              মোট রিপোর্ট
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline justify-between">
              <div className="text-3xl font-bold text-gray-900">
                {stats.totalReports}
              </div>
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        {/* Total Users */}
        <Card className="border-l-4 border-l-green-600">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              মোট ব্যবহারকারী
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline justify-between">
              <div className="text-3xl font-bold text-gray-900">
                {stats.totalUsers}
              </div>
              <Users className="w-5 h-5 text-green-600" />
            </div>
            <p className="text-xs text-gray-600 mt-1">
              নাগরিক: {stats.totalCitizens}
            </p>
          </CardContent>
        </Card>

        {/* Total Departments */}
        <Card className="border-l-4 border-l-purple-600">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              বিভাগ
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline justify-between">
              <div className="text-3xl font-bold text-gray-900">
                {stats.totalDepartments}
              </div>
              <Building2 className="w-5 h-5 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        {/* Resolution Rate */}
        <Card className="border-l-4 border-l-green-700">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              সমাধান হার
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline justify-between">
              <div className="text-3xl font-bold text-gray-900">
                {stats.resolutionRate}%
              </div>
              <TrendingUp className="w-5 h-5 text-green-700" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Reports by Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Status Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle>রিপোর্ট স্থিতি বিতরণ</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {Object.entries(stats.reportsByStatus).map(([status, count]) => (
                <div key={status} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-3 h-3 rounded-full ${
                        statusColors[status]?.split(" ")[0]
                      }`}
                    />
                    <span className="text-sm text-gray-700">
                      {statusLabels[status]}
                    </span>
                  </div>
                  <span className="font-semibold text-gray-900">{count}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Reports by Department */}
        <Card>
          <CardHeader>
            <CardTitle>বিভাগ অনুযায়ী রিপোর্ট</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.reportsByDepartment.length === 0 ? (
              <p className="text-sm text-gray-600">কোনো রিপোর্ট নেই</p>
            ) : (
              <div className="space-y-3">
                {stats.reportsByDepartment
                  .sort((a, b) => b.count - a.count)
                  .slice(0, 8)
                  .map((dept) => (
                    <div
                      key={dept.name}
                      className="flex items-center justify-between"
                    >
                      <span className="text-sm text-gray-700">{dept.name}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-green-600 rounded-full"
                            style={{
                              width: `${
                                (dept.count / stats.totalReports) * 100
                              }%`,
                            }}
                          />
                        </div>
                        <span className="font-semibold text-gray-900 w-6 text-right">
                          {dept.count}
                        </span>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Avg Resolution Time */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-600" />
              গড় সমাধান সময়
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-gray-900">
              {stats.avgResolutionTime ? `${stats.avgResolutionTime}h` : "N/A"}
            </div>
            <p className="text-sm text-gray-600 mt-2">
              {stats.avgResolutionTime
                ? `গড়ে ${stats.avgResolutionTime} ঘণ্টায় সমাধান`
                : "এখনো কোনো সমাধান নেই"}
            </p>
          </CardContent>
        </Card>

        {/* Platform Overview */}
        <Card>
          <CardHeader>
            <CardTitle>প্ল্যাটফর্ম সংক্ষিপ্তসার</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">সক্রিয় বিভাগ:</span>
              <span className="font-semibold">{stats.totalDepartments}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">নিবন্ধিত ব্যবহারকারী:</span>
              <span className="font-semibold">{stats.totalUsers}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">চলমান কাজ:</span>
              <span className="font-semibold">
                {stats.reportsByStatus.in_progress}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">সমাধান হারানো:</span>
              <span className="font-semibold">{stats.resolutionRate}%</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Links */}
      <Card>
        <CardHeader>
          <CardTitle>দ্রুত সংযোগ</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <Link
              href="/admin/departments"
              className="p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors text-center"
            >
              <Building2 className="w-6 h-6 mx-auto mb-2 text-blue-600" />
              <p className="text-sm font-medium text-gray-900">
                বিভাগ পরিচালনা
              </p>
            </Link>
            <Link
              href="/admin/users"
              className="p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors text-center"
            >
              <Users className="w-6 h-6 mx-auto mb-2 text-green-600" />
              <p className="text-sm font-medium text-gray-900">
                ব্যবহারকারী পরিচালনা
              </p>
            </Link>
            <a
              href="/admin/reports"
              className="p-4 bg-purple-50 hover:bg-purple-100 rounded-lg transition-colors text-center"
            >
              <FileText className="w-6 h-6 mx-auto mb-2 text-purple-600" />
              <p className="text-sm font-medium text-gray-900">সব রিপোর্ট</p>
            </a>
            <Link
              href="/admin/complaints"
              className="p-4 bg-red-50 hover:bg-red-100 rounded-lg transition-colors text-center"
            >
              <MessageSquareWarning className="w-6 h-6 mx-auto mb-2 text-red-600" />
              <p className="text-sm font-medium text-gray-900">
                অভিযোগ ব্যবস্থাপনা
              </p>
            </Link>
            <a
              href="/admin/analytics"
              className="p-4 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors text-center"
            >
              <TrendingUp className="w-6 h-6 mx-auto mb-2 text-orange-600" />
              <p className="text-sm font-medium text-gray-900">বিশ্লেষণ</p>
            </a>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
