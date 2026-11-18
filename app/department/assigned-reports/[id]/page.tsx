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

import { getReportDetail, updateReportStatus, addReportNote } from "./actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { notFound, redirect } from "next/navigation";
import { Database } from "@/types/database.types";

import { ReportHeader } from "@/components/department/reports/report-details/ReportHeader";
import { EmergencyBanner } from "@/components/department/reports/report-details/EmergencyBanner";
import { ReportLocation } from "@/components/department/reports/report-details/ReportLocation";
import { ReportMedia } from "@/components/department/reports/report-details/ReportMedia";
import { AiVerdict } from "@/components/department/reports/report-details/AiVerdict";
import { ReportTimeline } from "@/components/department/reports/report-details/ReportTimeline";
import { CitizenInfo } from "@/components/department/reports/report-details/CitizenInfo";
import { ReportMeta } from "@/components/department/reports/report-details/ReportMeta";
import { StatusUpdateForm } from "@/components/department/reports/report-details/StatusUpdateForm";
import { AddNoteForm } from "@/components/department/reports/report-details/AddNoteForm";

type ReportStatus = Database["public"]["Enums"]["report_status"];

async function handleStatusUpdate(formData: FormData) {
  "use server";
  const reportId = formData.get("reportId") as string;
  const newStatus = formData.get("newStatus") as string;
  const note = formData.get("note") as string;

  const result = await updateReportStatus(
    reportId,
    newStatus as ReportStatus,
    note || undefined,
  );

  if (result.success) {
    redirect(`/department/assigned-reports/${reportId}`);
  }
}

async function handleAddNote(formData: FormData) {
  "use server";
  const reportId = formData.get("reportId") as string;
  const note = formData.get("note") as string;

  await addReportNote(reportId, note);
  redirect(`/department/assigned-reports/${reportId}`);
}

export default async function ReportDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const report = await getReportDetail(id);

  if (!report) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <ReportHeader
        title={report.title}
        subCategory={report.sub_category}
        status={report.status}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Report Details */}
        <div className="lg:col-span-2 space-y-6">
          {report.is_emergency && <EmergencyBanner />}

          <Card>
            <CardHeader>
              <CardTitle>বিবরণ</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 leading-relaxed">
                {report.description}
              </p>
            </CardContent>
          </Card>

          <ReportLocation location={report.location} />
          <ReportMedia media={report.media} />
          {report.ai_verdict && <AiVerdict aiVerdict={report.ai_verdict} />}
          <ReportTimeline updates={report.updates} />
        </div>

        {/* Right: Actions & Citizen Info */}
        <div className="space-y-6">
          <CitizenInfo citizen={report.citizen} />
          <ReportMeta
            createdAt={report.created_at}
            upvoteCount={report.upvote_count}
            status={report.status}
          />
          <StatusUpdateForm
            reportId={report.id}
            status={report.status}
            onAction={handleStatusUpdate}
          />
          <AddNoteForm reportId={report.id} onAction={handleAddNote} />
        </div>
      </div>
    </div>
  );
}
