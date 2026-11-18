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

import { useState, useEffect } from "react";
import { getAssignedReports } from "./actions";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Search, AlertCircle, FileText } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { bn } from "date-fns/locale";
import { Database } from "@/types/database.types";

type ReportStatus = Database["public"]["Enums"]["report_status"];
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

interface ReportListItem {
  id: string;
  title: string;
  sub_category: string;
  status: string;
  created_at: string;
  citizen_name: string;
  is_emergency: boolean;
  upvote_count: number;
}

interface ReportListResponse {
  reports: ReportListItem[];
  total: number;
  counts: {
    assigned: number;
    in_progress: number;
    resolved: number;
  };
}

export default function AssignedReportsPage() {
  const [data, setData] = useState<ReportListResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [filteredReports, setFilteredReports] = useState<ReportListItem[]>([]);

  useEffect(() => {
    const loadReports = async () => {
      setLoading(true);
      const result = await getAssignedReports(
        filter === "all" ? undefined : (filter as ReportStatus),
      );
      setData(result);
      setLoading(false);
    };

    loadReports();
  }, [filter]);

  // Filter by search
  useEffect(() => {
    if (!data) return;

    const filtered = data.reports.filter(
      (report) =>
        report.title.toLowerCase().includes(search.toLowerCase()) ||
        report.citizen_name.toLowerCase().includes(search.toLowerCase()) ||
        report.sub_category.toLowerCase().includes(search.toLowerCase()),
    );

    setFilteredReports(filtered);
  }, [search, data]);

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
        <p className="text-gray-600 mt-4">লোড করা হচ্ছে...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900">
          কোনো তথ্য পাওয়া যায়নি
        </h3>
        <p className="text-gray-600 mt-2">আপনার বিভাগ সেটআপ সম্পূর্ণ করুন।</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">নির্ধারিত রিপোর্ট</h1>
        <p className="text-gray-600 mt-2">মোট {data.total} টি রিপোর্ট</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilter("all")}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === "all"
              ? "bg-green-600 text-white"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          সব ({data.total})
        </button>
        <button
          onClick={() => setFilter("assigned")}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === "assigned"
              ? "bg-blue-600 text-white"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          নির্ধারিত ({data.counts.assigned})
        </button>
        <button
          onClick={() => setFilter("in_progress")}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === "in_progress"
              ? "bg-yellow-600 text-white"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          চলমান ({data.counts.in_progress})
        </button>
        <button
          onClick={() => setFilter("resolved")}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            filter === "resolved"
              ? "bg-green-700 text-white"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          সমাধান হয়েছে ({data.counts.resolved})
        </button>
      </div>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-3 w-5 h-5 text-gray-400" />
        <input
          type="text"
          placeholder="রিপোর্ট খুঁজুন..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
        />
      </div>

      {/* Reports List */}
      <div className="space-y-3">
        {filteredReports.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
            <FileText className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-600">কোনো রিপোর্ট পাওয়া যায়নি</p>
          </div>
        ) : (
          filteredReports.map((report) => (
            <Link
              key={report.id}
              href={`/department/assigned-reports/${report.id}`}
              className="block group"
            >
              <Card className="border-l-4 border-l-gray-200 hover:shadow-lg hover:border-l-green-600 transition-all duration-200">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    {/* Left: Report Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        {report.is_emergency && (
                          <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
                        )}
                        <h3 className="font-semibold text-gray-900 truncate group-hover:text-green-600 transition-colors">
                          {report.title}
                        </h3>
                      </div>

                      <p className="text-sm text-gray-600 mb-2">
                        <span className="font-medium">
                          {report.citizen_name}
                        </span>
                        {" • "}
                        <span>{report.sub_category}</span>
                      </p>

                      <p className="text-xs text-gray-500">
                        {format(
                          new Date(report.created_at),
                          "dd MMM yyyy, HH:mm",
                          {
                            locale: bn,
                          },
                        )}
                      </p>
                    </div>

                    {/* Right: Status & Stats */}
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <Badge className={statusColors[report.status]}>
                        {statusLabels[report.status]}
                      </Badge>

                      {report.upvote_count > 0 && (
                        <span className="text-xs text-gray-600">
                          👍 {report.upvote_count}
                        </span>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))
        )}
      </div>

      {/* Stats Summary */}
      {filteredReports.length > 0 && (
        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4 text-sm text-green-900">
            <p>
              দেখাচ্ছে{" "}
              <span className="font-semibold">{filteredReports.length}</span> টি
              রিপোর্ট
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
