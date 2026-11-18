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

import { getInProgressReports } from "./actions";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, FileText, AlertTriangle } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { bn } from "date-fns/locale";

export default async function InProgressPage() {
  const reports = await getInProgressReports();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">চলমান রিপোর্ট</h1>
        <p className="text-gray-600 mt-2">
          মোট {reports?.length || 0}টি রিপোর্ট চলমান আছে
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
          <div className="flex items-center gap-3">
            <Clock className="w-8 h-8 text-yellow-600" />
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {reports?.length || 0}
              </p>
              <p className="text-sm text-gray-600 mt-1">চলমান কাজ</p>
            </div>
          </div>
        </div>
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-8 h-8 text-red-600" />
            <div>
              <p className="text-2xl font-bold text-gray-900">
                {reports?.filter((r) => r.is_emergency).length || 0}
              </p>
              <p className="text-sm text-gray-600 mt-1">জরুরি</p>
            </div>
          </div>
        </div>
      </div>

      {/* Reports List */}
      <div className="space-y-3">
        {!reports || reports.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
            <FileText className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-600">কোনো চলমান রিপোর্ট নেই</p>
          </div>
        ) : (
          reports.map((report) => (
            <Link
              key={report.id}
              href={`/department/assigned-reports/${report.id}`}
              className="block group"
            >
              <Card className="border-l-4 border-l-yellow-500 hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        {report.is_emergency && (
                          <AlertTriangle className="w-4 h-4 text-red-600 flex-shrink-0" />
                        )}
                        <h3 className="font-semibold text-gray-900 truncate group-hover:text-green-600 transition-colors">
                          {report.title}
                        </h3>
                      </div>

                      <p className="text-sm text-gray-600">
                        {report.citizen_name}
                        {report.sub_category && ` • ${report.sub_category}`}
                      </p>

                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <span>
                          তৈরি:{" "}
                          {report.created_at
                            ? format(
                                new Date(report.created_at),
                                "dd MMM yyyy",
                                { locale: bn },
                              )
                            : "অজানা"}
                        </span>
                        <span
                          className={`font-medium ${
                            report.days_in_progress > 3
                              ? "text-red-600"
                              : "text-yellow-600"
                          }`}
                        >
                          ⏱ {report.days_in_progress} দিন ধরে চলমান
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <Badge className="bg-yellow-100 text-yellow-800">
                        চলমান
                      </Badge>
                      {(report.upvote_count ?? 0) > 0 && (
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
