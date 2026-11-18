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

import { getDepartmentStats } from "./actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  Clock,
  FileText,
  TrendingUp,
  AlertCircle,
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { bn } from "date-fns/locale";

const statusColors: Record<string, string> = {
  assigned: "bg-blue-100 text-blue-800",
  in_progress: "bg-yellow-100 text-yellow-800",
  resolved: "bg-green-100 text-green-800",
  pending: "bg-gray-100 text-gray-800",
  ai_rejected: "bg-red-100 text-red-800",
};

const statusLabels: Record<string, string> = {
  assigned: "নির্ধারিত",
  in_progress: "চলমান",
  resolved: "সমাধান হয়েছে",
  pending: "অপেক্ষায়",
  ai_rejected: "বাতিল",
};

export default async function DepartmentDashboard() {
  const stats = await getDepartmentStats();

  if (!stats) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900">
          বিভাগ তথ্য পাওয়া যায়নি
        </h3>
        <p className="text-gray-600 mt-2">
          আপনার বিভাগ সেটআপ সম্পূর্ণ করতে প্রশাসকের সাথে যোগাযোগ করুন।
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">ড্যাশবোর্ড</h1>
        <p className="text-gray-600 mt-2">স্বাগতম, {stats.departmentName}</p>
      </div>

      {/* Stats Grid */}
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
                {stats.totalCount}
              </div>
              <FileText className="w-5 h-5 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        {/* Assigned */}
        <Card className="border-l-4 border-l-purple-600">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              নির্ধারিত
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline justify-between">
              <div className="text-3xl font-bold text-gray-900">
                {stats.assignedCount}
              </div>
              <AlertCircle className="w-5 h-5 text-purple-600" />
            </div>
          </CardContent>
        </Card>

        {/* In Progress */}
        <Card className="border-l-4 border-l-yellow-600">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              চলমান
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline justify-between">
              <div className="text-3xl font-bold text-gray-900">
                {stats.inProgressCount}
              </div>
              <Clock className="w-5 h-5 text-yellow-600" />
            </div>
          </CardContent>
        </Card>

        {/* Resolved */}
        <Card className="border-l-4 border-l-green-600">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">
              সমাধান হয়েছে
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-baseline justify-between">
              <div className="text-3xl font-bold text-gray-900">
                {stats.resolvedCount}
              </div>
              <CheckCircle2 className="w-5 h-5 text-green-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Resolution Rate */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              সমাধান হার
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold text-gray-900">
              {stats.resolutionRate}%
            </div>
            <p className="text-sm text-gray-600 mt-2">
              {stats.totalCount} টি রিপোর্টের মধ্যে {stats.resolvedCount} টি
              সমাধান হয়েছে
            </p>
          </CardContent>
        </Card>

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
                : "এখনো কোনো রিপোর্ট সমাধান হয়নি"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Reports */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>সাম্প্রতিক রিপোর্ট</span>
            <Link
              href="/department/assigned-reports"
              className="text-sm text-green-600 hover:text-green-700 font-medium"
            >
              সব দেখুন →
            </Link>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {stats.recentReports.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-600">কোনো রিপোর্ট নেই</p>
            </div>
          ) : (
            <div className="space-y-3">
              {stats.recentReports.map((report) => (
                <Link
                  key={report.id}
                  href={`/department/assigned-reports/${report.id}`}
                  className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-gray-900 truncate">
                      {report.title}
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">
                      {report.citizen_name} • {report.sub_category}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {format(
                        new Date(report.created_at),
                        "dd MMM yyyy, HH:mm",
                        {
                          locale: bn,
                        },
                      )}
                    </p>
                  </div>
                  <Badge className={statusColors[report.status]}>
                    {statusLabels[report.status]}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
