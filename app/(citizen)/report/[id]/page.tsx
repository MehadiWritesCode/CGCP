// app/(citizen)/report/[id]/page.tsx
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChevronLeft } from "lucide-react";

import { Topbar } from "@/components/citizen/Topbar";
import { getReportDetail } from "@/lib/queries/citizen/report-details";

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
} from "@/components/citizen/report/report-details";

interface Props {
  params: { id: string };
}

export default async function ReportDetailPage({ params }: Props) {
  // ── Data fetch (auth + ownership enforced inside) ──────────────────────
  const result = await getReportDetail(params.id);

  if (result.error === "UNAUTHORIZED") redirect("/login");
  if (result.error === "NOT_FOUND" || result.error === "PARSE_ERROR")
    notFound();

  const report = result.data!;
  const hasUpvoted = result.hasUpvoted;

  return (
    <div className="flex flex-col min-h-screen pb-24 md:pb-6">
      <Topbar title="রিপোর্ট বিবরণ" />

      <main className="flex-1 px-4 md:px-6 py-6 max-w-3xl w-full mx-auto space-y-4">
        {/* Back */}
        <Link
          href="/report/history"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" />
          সব রিপোর্ট
        </Link>

        {/* ── Header ──────────────────────────────────────────────────── */}
        <ReportHeader report={report} />

        {/* ── Action Bar (upvote + share) ──────────────────────────────── */}
        <div className="flex items-center gap-2 flex-wrap">
          {report.status !== "ai_rejected" && report.status !== "closed" && (
            <UpvoteButton
              reportId={report.id}
              initialCount={report.upvote_count}
              initialUpvoted={hasUpvoted}
            />
          )}
          <ShareButton reportId={report.id} title={report.title} />
        </div>

        {/* ── Description ─────────────────────────────────────────────── */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h2 className="font-semibold text-gray-800 text-sm mb-3">বিবরণ</h2>
          <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
            {report.description}
          </p>
        </div>

        {/* ── Media ───────────────────────────────────────────────────── */}
        <MediaGallery media={report.report_media} />

        {/* ── AI Verdict ──────────────────────────────────────────────── */}
        <AIVerdict report={report} />

        {/* ── Assigned Department ──────────────────────────────────────── */}
        {report.departments && (
          <AssignedDepartment
            department={report.departments}
            assignedAt={report.assigned_at}
          />
        )}

        {/* ── Resolution Note ──────────────────────────────────────────── */}
        {report.resolution_note && (
          <ResolutionNote
            note={report.resolution_note}
            resolvedAt={report.resolved_at}
          />
        )}

        {/* ── Progress Timeline ────────────────────────────────────────── */}
        <ReportTimeline report={report} />

        {/* ── Update History ───────────────────────────────────────────── */}
        <UpdateHistory updates={report.report_updates} />

        {/* ── Reopen Banner ────────────────────────────────────────────── */}
        {report.status === "resolved" && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center justify-between gap-3 flex-wrap">
            <div>
              <p className="text-sm font-medium text-yellow-800">
                সমস্যা এখনো আছে?
              </p>
              <p className="text-xs text-yellow-600 mt-0.5">
                রিপোর্টটি পুনরায় খুলে কর্তৃপক্ষকে জানান
              </p>
            </div>
            <ReopenButton reportId={report.id} />
          </div>
        )}
      </main>
    </div>
  );
}
