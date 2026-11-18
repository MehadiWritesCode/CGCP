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

// components/citizen/dashboard/RecentReports.tsx

import Link from "next/link";
import { FileText, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { DashboardReport } from "@/lib/queries/citizen/dashboard";

const statusLabel: Record<string, { label: string; color: string }> = {
  pending: { label: "অপেক্ষমান", color: "bg-yellow-100 text-yellow-700" },
  ai_verified: { label: "AI যাচাইকৃত", color: "bg-blue-100 text-blue-700" },
  ai_rejected: { label: "প্রত্যাখ্যাত", color: "bg-red-100 text-red-700" },
  assigned: { label: "নিযুক্ত", color: "bg-purple-100 text-purple-700" },
  in_progress: { label: "চলমান", color: "bg-orange-100 text-orange-700" },
  resolved: { label: "সমাধান হয়েছে", color: "bg-green-100 text-green-700" },
  closed: { label: "বন্ধ", color: "bg-gray-100 text-gray-600" },
  reopened: { label: "পুনরায় খোলা", color: "bg-red-100 text-red-700" },
};

const categoryLabel: Record<string, string> = {
  murder: "হত্যা",
  robbery: "ডাকাতি",
  theft: "চুরি",
  rape: "ধর্ষণ",
  assault: "হামলা",
  threat: "হুমকি",
  kidnapping: "অপহরণ",
  fraud: "প্রতারণা",
  drug: "মাদক",
  vandalism: "ভাঙচুর",
  crime_other: "অপরাধ (অন্যান্য)",
  road_damage: "রাস্তার ক্ষতি",
  traffic_light: "ট্রাফিক লাইট",
  street_light: "রাস্তার আলো",
  footpath: "ফুটপাত",
  bridge_damage: "সেতু ক্ষতি",
  drainage: "ড্রেনেজ",
  garbage: "ময়লা",
  public_property: "সরকারি সম্পদ",
  water_supply: "পানি সরবরাহ",
  gas_supply: "গ্যাস সরবরাহ",
  urban_other: "নগর (অন্যান্য)",
  fire: "আগুন",
  flood: "বন্যা",
  accident: "দুর্ঘটনা",
  building_collapse: "ভবন ধস",
  gas_leak: "গ্যাস লিক",
  emergency_other: "জরুরি (অন্যান্য)",
  health_hazard: "স্বাস্থ্য ঝুঁকি",
  epidemic: "মহামারি",
  hospital_issue: "হাসপাতাল সমস্যা",
  health_other: "স্বাস্থ্য (অন্যান্য)",
  air_pollution: "বায়ু দূষণ",
  water_pollution: "পানি দূষণ",
  noise_pollution: "শব্দ দূষণ",
  tree_cutting: "গাছ কাটা",
  environment_other: "পরিবেশ (অন্যান্য)",
  power_outage: "বিদ্যুৎ বিভ্রাট",
  power_other: "বিদ্যুৎ (অন্যান্য)",
  other: "অন্যান্য",
};

interface RecentReportsProps {
  reports: DashboardReport[];
}

export function RecentReports({ reports }: RecentReportsProps) {
  return (
    // On mobile: rounded-none, full width, border-x-0
    // On desktop: rounded-xl, border all sides
    <div className="bg-white border-y border-gray-100 md:rounded-xl md:border md:border-gray-100 md:shadow-sm">
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-gray-100">
        <h3 className="font-semibold text-gray-800 text-sm">
          সাম্প্রতিক রিপোর্ট
        </h3>
        <Link
          href="/report/history"
          className="text-xs text-green-600 hover:underline flex items-center gap-0.5"
        >
          সব দেখুন <ChevronRight className="w-3 h-3" />
        </Link>
      </div>

      {!reports || reports.length === 0 ? (
        <div className="text-center py-12">
          <FileText className="w-10 h-10 text-gray-200 mx-auto mb-3" />
          <p className="text-sm text-gray-400">এখনো কোনো রিপোর্ট নেই</p>
          <Link href="/report/new">
            <Button
              variant="outline"
              className="mt-4 text-sm text-green-600 border-green-200"
            >
              প্রথম রিপোর্ট করুন
            </Button>
          </Link>
        </div>
      ) : (
        <div className="divide-y divide-gray-50">
          {reports.map((report) => {
            const status = statusLabel[report.status] ?? {
              label: report.status,
              color: "bg-gray-100 text-gray-600",
            };
            return (
              <Link
                key={report.id}
                href={`/report/${report.id}`}
                className="flex items-center gap-3 px-4 py-3.5 hover:bg-gray-50 active:bg-gray-100 transition-colors"
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {report.title}
                    </p>
                    {report.is_emergency && (
                      <span className="text-xs bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-medium shrink-0">
                        জরুরি
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className="text-xs text-gray-400">
                      {(report.sub_category
                        ? categoryLabel[report.sub_category]
                        : null) ??
                        report.sub_category ??
                        "অজানা"}
                    </span>
                    <span className="text-gray-200 text-xs">•</span>
                    <span className="text-xs text-gray-400">
                      {new Date(report.created_at).toLocaleDateString("bn-BD")}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`text-xs px-2 py-1 rounded-full font-medium ${status.color}`}
                  >
                    {status.label}
                  </span>
                  <ChevronRight className="w-4 h-4 text-gray-300" />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
