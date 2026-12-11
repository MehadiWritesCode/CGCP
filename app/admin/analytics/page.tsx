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

import { getAdminAnalytics } from "@/lib/queries/adminAnalytics";
import { AlertCircle } from "lucide-react";

import dynamic from "next/dynamic";

const AnalyticsCharts = dynamic(
  () =>
    import("@/components/admin/analytics/AnalyticsCharts").then(
      (mod) => mod.AnalyticsCharts,
    ),
  {
    loading: () => (
      <div className="py-10 text-center text-sm text-gray-500">
        চার্ট লোড হচ্ছে...
      </div>
    ),
  },
);

export default async function AdminAnalyticsPage() {
  const data = await getAdminAnalytics();

  if (!data) {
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
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">বিশ্লেষণ</h1>
        <p className="text-gray-600 mt-2">প্ল্যাটফর্মের বিস্তারিত পরিসংখ্যান</p>
      </div>
      <AnalyticsCharts data={data} />
    </div>
  );
}
