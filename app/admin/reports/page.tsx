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

import { useState, useEffect, useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Database } from "@/types/database.types";
import { FileText, Search, AlertTriangle, Eye } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { bn } from "date-fns/locale";
import { createBrowserClient } from "@supabase/ssr";

type ReportStatus = Database["public"]["Enums"]["report_status"];

const statusColors: Record<string, string> = {
  pending: "bg-gray-100 text-gray-800",
  assigned: "bg-blue-100 text-blue-800",
  in_progress: "bg-yellow-100 text-yellow-800",
  resolved: "bg-green-100 text-green-800",
  ai_rejected: "bg-red-100 text-red-800",
  ai_verified: "bg-purple-100 text-purple-800",
  closed: "bg-gray-100 text-gray-800",
  reopened: "bg-orange-100 text-orange-800",
};

const statusLabels: Record<string, string> = {
  pending: "অপেক্ষায়",
  assigned: "নির্ধারিত",
  in_progress: "চলমান",
  resolved: "সমাধান হয়েছে",
  ai_rejected: "বাতিল",
  ai_verified: "যাচাই করা",
  closed: "বন্ধ",
  reopened: "পুনরায় খোলা",
};

interface Report {
  id: string;
  title: string;
  sub_category: string | null;
  status: ReportStatus;
  created_at: string;
  is_emergency: boolean;
  upvote_count: number;
  citizen_name: string;
  department_name: string | null;
}

interface Department {
  id: string;
  name: string;
  type: string;
}

export default function AdminReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [deptFilter, setDeptFilter] = useState("all");
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    const supabase = createBrowserClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    );

    async function loadData() {
      // reports ও departments একে অপরের উপর নির্ভর করে না, তাই একসাথে
      const [{ data: reportsData }, { data: depts }] = await Promise.all([
        supabase
          .from("reports")
          .select(
            "id, title, sub_category, status, created_at, is_emergency, upvote_count, citizen_id, assigned_dept_id",
          )
          .order("created_at", { ascending: false }),
        supabase.from("departments").select("id, name, type").order("name"),
      ]);

      // citizens-এর জন্য reports-এর citizen_id লাগে, তাই এটা পরে
      const citizenIds = [
        ...new Set(reportsData?.map((r) => r.citizen_id) || []),
      ];
      const { data: citizens } = await supabase
        .from("profiles")
        .select("id, full_name")
        .in("id", citizenIds);

      const citizenMap = new Map(citizens?.map((c) => [c.id, c.full_name]) || []);
      const deptMap = new Map(depts?.map((d) => [d.id, d.name]) || []);

      const formattedReports: Report[] = (reportsData || []).map((r) => ({
        id: r.id,
        title: r.title,
        sub_category: r.sub_category,
        status: r.status as ReportStatus,
        created_at: r.created_at,
        is_emergency: r.is_emergency,
        upvote_count: r.upvote_count,
        citizen_name: citizenMap.get(r.citizen_id) || "Unknown",
        department_name: r.assigned_dept_id
          ? deptMap.get(r.assigned_dept_id) || null
          : null,
      }));

      // Count by status
      const statusCounts: Record<string, number> = {};
      formattedReports.forEach((r) => {
        statusCounts[r.status] = (statusCounts[r.status] || 0) + 1;
      });

      setReports(formattedReports);
      setDepartments(depts || []);
      setCounts(statusCounts);
      setLoading(false);
    }

    loadData();
  }, []);

  const filtered = useMemo(() => {
    let result = reports;

    if (statusFilter !== "all") {
      result = result.filter((r) => r.status === statusFilter);
    }
    if (deptFilter !== "all") {
      result = result.filter((r) => r.department_name === deptFilter);
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (r) =>
          r.title.toLowerCase().includes(q) ||
          r.citizen_name.toLowerCase().includes(q) ||
          (r.sub_category || "").toLowerCase().includes(q),
      );
    }
    return result;
  }, [reports, statusFilter, deptFilter, search]);

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600" />
        <p className="text-gray-600 mt-4">লোড হচ্ছে...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">সব রিপোর্ট</h1>
        <p className="text-gray-600 mt-2">মোট {reports.length}টি রিপোর্ট</p>
      </div>

      {/* Status Count Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          {
            key: "pending",
            label: "অপেক্ষায়",
            color: "bg-gray-50 border-gray-200",
          },
          {
            key: "assigned",
            label: "নির্ধারিত",
            color: "bg-blue-50 border-blue-200",
          },
          {
            key: "in_progress",
            label: "চলমান",
            color: "bg-yellow-50 border-yellow-200",
          },
          {
            key: "resolved",
            label: "সমাধান",
            color: "bg-green-50 border-green-200",
          },
        ].map((item) => (
          <div
            key={item.key}
            onClick={() =>
              setStatusFilter(statusFilter === item.key ? "all" : item.key)
            }
            className={`p-3 rounded-lg border cursor-pointer transition-all ${item.color} ${
              statusFilter === item.key ? "ring-2 ring-green-500" : ""
            }`}
          >
            <p className="text-2xl font-bold text-gray-900">
              {counts[item.key] || 0}
            </p>
            <p className="text-xs text-gray-600 mt-1">{item.label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3">
        {/* Status Filter */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setStatusFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              statusFilter === "all"
                ? "bg-green-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            সব ({reports.length})
          </button>
          {Object.entries(statusLabels).map(([key, label]) => (
            <button
              key={key}
              onClick={() =>
                setStatusFilter(statusFilter === key ? "all" : key)
              }
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                statusFilter === key
                  ? "bg-green-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {label} ({counts[key] || 0})
            </button>
          ))}
        </div>
      </div>

      {/* Department + Search */}
      <div className="flex flex-col md:flex-row gap-3">
        {/* Department Filter */}
        <select
          value={deptFilter}
          onChange={(e) => setDeptFilter(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
        >
          <option value="all">সব বিভাগ</option>
          {departments.map((d) => (
            <option key={d.id} value={d.name}>
              {d.name}
            </option>
          ))}
        </select>

        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="রিপোর্ট খুঁজুন..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
      </div>

      {/* Reports List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
            <FileText className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-600">কোনো রিপোর্ট পাওয়া যায়নি</p>
          </div>
        ) : (
          filtered.map((report) => (
            <Card key={report.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      {report.is_emergency && (
                        <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
                      )}
                      <h3 className="font-semibold text-gray-900 truncate">
                        {report.title}
                      </h3>
                    </div>
                    <p className="text-sm text-gray-600">
                      {report.citizen_name}
                      {report.sub_category && ` • ${report.sub_category}`}
                    </p>
                    {report.department_name && (
                      <p className="text-xs text-green-600 mt-1">
                        📍 {report.department_name}
                      </p>
                    )}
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

                  <div className="flex flex-col items-end gap-2 flex-shrink-0">
                    <Badge className={statusColors[report.status]}>
                      {statusLabels[report.status]}
                    </Badge>
                    {report.upvote_count > 0 && (
                      <span className="text-xs text-gray-500">
                        👍 {report.upvote_count}
                      </span>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {filtered.length > 0 && (
        <p className="text-sm text-gray-600 text-center">
          {filtered.length}টি রিপোর্ট দেখাচ্ছে
        </p>
      )}
    </div>
  );
}
