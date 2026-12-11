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

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, FileText } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { bn } from "date-fns/locale";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";

async function getResolvedReports() {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    },
  );

  const user = await getCurrentUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("department_id")
    .eq("id", user.id)
    .single();

  if (!profile?.department_id) return null;

  const { data: reports } = await supabase
    .from("reports")
    .select(
      "id, title, sub_category, status, created_at, resolved_at, citizen_id, upvote_count",
    )
    .eq("assigned_dept_id", profile.department_id)
    .eq("status", "resolved")
    .order("resolved_at", { ascending: false });

  if (!reports) return [];

  const citizenIds = [...new Set(reports.map((r) => r.citizen_id))];
  const { data: citizens } = await supabase
    .from("profiles")
    .select("id, full_name")
    .in("id", citizenIds);

  const citizenMap = new Map(citizens?.map((c) => [c.id, c.full_name]) || []);

  return reports.map((r) => ({
    ...r,
    citizen_name: citizenMap.get(r.citizen_id) || "Unknown",
    resolution_time: r.resolved_at
      ? Math.round(
          (new Date(r.resolved_at).getTime() -
            new Date(r.created_at).getTime()) /
            (1000 * 60 * 60),
        )
      : null,
  }));
}

export default async function ResolvedReportsPage() {
  const reports = await getResolvedReports();

  const avgTime =
    reports && reports.length > 0
      ? Math.round(
          reports.reduce((sum, r) => sum + (r.resolution_time || 0), 0) /
            reports.length,
        )
      : null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">সমাধান হয়েছে</h1>
        <p className="text-gray-600 mt-2">
          মোট {reports?.length || 0}টি রিপোর্ট সমাধান হয়েছে
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {reports?.length || 0}
              </p>
              <p className="text-sm text-gray-600">মোট সমাধান</p>
            </div>
          </div>
        </div>
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center gap-3">
            <Clock className="w-8 h-8 text-blue-600" />
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {avgTime ? `${avgTime}h` : "N/A"}
              </p>
              <p className="text-sm text-gray-600">গড় সমাধান সময়</p>
            </div>
          </div>
        </div>
      </div>

      {/* Reports List */}
      <div className="space-y-3">
        {!reports || reports.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
            <FileText className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-600">এখনো কোনো রিপোর্ট সমাধান হয়নি</p>
          </div>
        ) : (
          reports.map((report) => (
            <Link
              key={report.id}
              href={`/department/assigned-reports/${report.id}`}
              className="block group"
            >
              <Card className="border-l-4 border-l-green-600 hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 truncate group-hover:text-green-600 transition-colors">
                        {report.title}
                      </h3>
                      <p className="text-sm text-gray-600 mt-1">
                        {report.citizen_name}
                        {report.sub_category && ` • ${report.sub_category}`}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <span>
                          তৈরি:{" "}
                          {format(new Date(report.created_at), "dd MMM yyyy", {
                            locale: bn,
                          })}
                        </span>
                        {report.resolved_at && (
                          <span>
                            সমাধান:{" "}
                            {format(
                              new Date(report.resolved_at),
                              "dd MMM yyyy",
                              { locale: bn },
                            )}
                          </span>
                        )}
                        {report.resolution_time && (
                          <span className="text-green-600">
                            ⏱ {report.resolution_time}h
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <Badge className="bg-green-100 text-green-800">
                        সমাধান হয়েছে ✓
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
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
