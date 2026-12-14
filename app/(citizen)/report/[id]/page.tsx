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

import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { CitizenTopbar } from "@/components/citizen/CitizenTopbar";
import { getReportDetail } from "@/lib/queries/citizen/report-details";
import { getT } from "@/lib/i18n/server";

import {
  ReportHeader,
  MediaGallery,
  AIVerdict,
  AssignedDepartment,
  ResolutionNote,
  ReportTimeline,
  UpdateHistory,
  UpvoteButton,
  ReopenButton,
  ShareButton,
  DownloadPdfButton,
  VerifyingBanner,
} from "@/components/citizen/report/report-details";
import { ReportViewTracker } from "@/components/citizen/report/report-details/ui/ReportViewTracker";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function ReportDetailPage({ params }: Props) {
  const { id } = await params;
  const t = await getT();

  const result = await getReportDetail(id);
  if (result.error === "UNAUTHORIZED") redirect("/login");
  if (result.error === "NOT_FOUND" || result.error === "PARSE_ERROR")
    notFound();

  const report = result.data!;
  const hasUpvoted = result.hasUpvoted;

  return (
    <div className="flex flex-col min-h-screen pb-24 md:pb-6">
      <CitizenTopbar title={t("rd.pageTitle")} />
      <ReportViewTracker reportId={report.id} />

      <main className="flex-1 px-4 md:px-6 py-6 max-w-3xl w-full mx-auto space-y-4">
        {/* Back */}
        <Link
          href="/report/history"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          {t("rd.back")}
        </Link>

        <ReportHeader report={report} />

        <div className="flex items-center gap-2 flex-wrap">
          {report.status !== "ai_rejected" && report.status !== "closed" && (
            <UpvoteButton
              reportId={report.id}
              initialCount={report.upvote_count}
              initialUpvoted={hasUpvoted}
            />
          )}
          <ShareButton reportId={report.id} title={report.title} />
          <DownloadPdfButton reportId={report.id} />
        </div>

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h2 className="font-semibold text-gray-800 text-sm mb-3">
            {t("rd.description")}
          </h2>
          <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
            {report.description}
          </p>
        </div>

        <MediaGallery media={report.report_media} />
        <VerifyingBanner
          reportId={report.id}
          active={report.status === "pending" && !report.ai_checked_at}
        />
        <AIVerdict report={report} />

        {report.departments && (
          <AssignedDepartment
            department={report.departments}
            assignedAt={report.assigned_at}
          />
        )}

        {report.resolution_note && (
          <ResolutionNote
            note={report.resolution_note}
            resolvedAt={report.resolved_at}
          />
        )}

        <ReportTimeline report={report} />

        <UpdateHistory updates={report.report_updates} />

        {report.status === "resolved" && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center justify-between gap-3 flex-wrap">
            <div>
              <p className="text-sm font-medium text-yellow-800">
                {t("rd.stillIssue")}
              </p>
              <p className="text-xs text-yellow-600 mt-0.5">
                {t("rd.stillIssueSub")}
              </p>
            </div>
            <ReopenButton reportId={report.id} />
          </div>
        )}
      </main>
    </div>
  );
}
