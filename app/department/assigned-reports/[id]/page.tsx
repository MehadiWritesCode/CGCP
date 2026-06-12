import { getReportDetail, updateReportStatus, addReportNote } from "./action";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

import {
  MapPin,
  User,
  Phone,
  Mail,
  CheckCircle2,
  AlertTriangle,
  ChevronLeft,
  ImageDown,
} from "lucide-react";

import Image from "next/image";
import Link from "next/link";
import { format } from "date-fns";
import { bn } from "date-fns/locale";
import { notFound, redirect } from "next/navigation";
import { Database } from "@/types/database.types";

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
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link
          href="/department/assigned-reports"
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900">{report.title}</h1>
          <p className="text-gray-600 mt-1">{report.sub_category}</p>
        </div>
        <Badge className={statusColors[report.status]}>
          {statusLabels[report.status]}
        </Badge>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Report Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Emergency Badge */}
          {report.is_emergency && (
            <div className="flex items-center gap-3 p-4 bg-red-50 border border-red-200 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-red-600" />
              <div>
                <h3 className="font-semibold text-red-900">জরুরি রিপোর্ট</h3>
                <p className="text-sm text-red-700">
                  এই রিপোর্টটি জরুরি হিসাবে চিহ্নিত করা হয়েছে
                </p>
              </div>
            </div>
          )}

          {/* Description */}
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

          {/* Location */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5" />
                অবস্থান
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div>
                <p className="text-gray-600">ঠিকানা</p>
                <p className="font-medium text-gray-900">
                  {report.location.address}
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-600">বিভাগ</p>
                  <p className="font-medium text-gray-900">
                    {report.location.division}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">জেলা</p>
                  <p className="font-medium text-gray-900">
                    {report.location.district}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">উপজেলা</p>
                  <p className="font-medium text-gray-900">
                    {report.location.upazila}
                  </p>
                </div>
                <div>
                  <p className="text-gray-600">ইউনিয়ন</p>
                  <p className="font-medium text-gray-900">
                    {report.location.union_or_ward}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Media */}
          {report.media.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ImageDown className="w-5 h-5" />
                  ছবি / ভিডিও ({report.media.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {report.media.map((m) => (
                    <Link
                      key={m.id}
                      href={m.public_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="relative group aspect-square rounded-lg overflow-hidden bg-gray-100"
                    >
                      <Image
                        src={m.public_url}
                        alt="Report media"
                        fill
                        className="object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                        <span className="text-white text-xs font-medium opacity-0 group-hover:opacity-100">
                          View
                        </span>
                      </div>
                    </Link>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* AI Verdict */}
          {report.ai_verdict && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5" />
                  AI যাচাই ফলাফল
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                  <span className="font-medium text-green-900">
                    প্রকৃত রিপোর্ট
                  </span>
                  <span className="text-green-700 font-bold">
                    {report.ai_verdict.is_genuine ? "হ্যাঁ" : "না"}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <span className="font-medium text-blue-900">
                    আত্মবিশ্বাসের স্তর
                  </span>
                  <span className="text-blue-700 font-bold">
                    {Math.round(report.ai_verdict.confidence_score * 100)}%
                  </span>
                </div>
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm text-gray-700">
                    {report.ai_verdict.verdict}
                  </p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle>সময়রেখা</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {report.updates.length === 0 ? (
                  <p className="text-gray-600 text-sm">কোনো আপডেট নেই</p>
                ) : (
                  report.updates.map((update, idx) => (
                    <div key={update.id} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-3 h-3 rounded-full bg-green-600" />
                        {idx < report.updates.length - 1 && (
                          <div className="w-0.5 h-12 bg-gray-200 my-1" />
                        )}
                      </div>
                      <div className="flex-1 pb-4">
                        <p className="font-medium text-gray-900">
                          {update.old_status &&
                          update.new_status !== update.old_status
                            ? `${statusLabels[update.old_status]} → ${statusLabels[update.new_status]}`
                            : update.note || "আপডেট"}
                        </p>
                        <p className="text-sm text-gray-600 mt-1">
                          {update.updated_by_name}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          {format(
                            new Date(update.created_at),
                            "dd MMM yyyy, HH:mm",
                            {
                              locale: bn,
                            },
                          )}
                        </p>
                        {update.note && (
                          <p className="text-sm text-gray-700 mt-2 p-2 bg-gray-50 rounded">
                            {update.note}
                          </p>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right: Actions & Citizen Info */}
        <div className="space-y-6">
          {/* Citizen Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                নাগরিক তথ্য
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-sm text-gray-600">নাম</p>
                <p className="font-medium text-gray-900">
                  {report.citizen.name}
                </p>
              </div>
              {report.citizen.phone && (
                <div>
                  <p className="text-sm text-gray-600">ফোন</p>
                  <a
                    href={`tel:${report.citizen.phone}`}
                    className="font-medium text-green-600 hover:text-green-700 flex items-center gap-2"
                  >
                    <Phone className="w-4 h-4" />
                    {report.citizen.phone}
                  </a>
                </div>
              )}
              {report.citizen.email && (
                <div>
                  <p className="text-sm text-gray-600">ইমেইল</p>
                  <a
                    href={`mailto:${report.citizen.email}`}
                    className="font-medium text-green-600 hover:text-green-700 flex items-center gap-2"
                  >
                    <Mail className="w-4 h-4" />
                    {report.citizen.email}
                  </a>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Report Meta */}
          <Card>
            <CardHeader>
              <CardTitle>রিপোর্ট তথ্য</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-gray-600">তৈরি করা হয়েছে</span>
                <span className="font-medium">
                  {format(new Date(report.created_at), "dd MMM yyyy", {
                    locale: bn,
                  })}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">প্রতিক্রিয়া</span>
                <span className="font-medium">{report.upvote_count}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600">অবস্থা</span>
                <Badge className={statusColors[report.status]}>
                  {statusLabels[report.status]}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Status Update Form */}
          {(report.status === "assigned" ||
            report.status === "in_progress") && (
            <Card>
              <CardHeader>
                <CardTitle>স্থিতি আপডেট করুন</CardTitle>
              </CardHeader>
              <CardContent>
                <form action={handleStatusUpdate} className="space-y-4">
                  <input type="hidden" name="reportId" value={report.id} />

                  <div>
                    <label className="text-sm font-medium text-gray-900 block mb-2">
                      নতুন স্থিতি
                    </label>
                    <select
                      name="newStatus"
                      defaultValue={report.status}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                    >
                      {report.status === "assigned" && (
                        <>
                          <option value="assigned">নির্ধারিত</option>
                          <option value="in_progress">চলমান</option>
                        </>
                      )}
                      {report.status === "in_progress" && (
                        <>
                          <option value="in_progress">চলমান</option>
                          <option value="resolved">সমাধান হয়েছে</option>
                        </>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="text-sm font-medium text-gray-900 block mb-2">
                      নোট (ঐচ্ছিক)
                    </label>
                    <textarea
                      name="note"
                      placeholder="কাজের অগ্রগতি সম্পর্কে নোট..."
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                      rows={3}
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium transition-colors"
                  >
                    স্থিতি আপডেট করুন
                  </button>
                </form>
              </CardContent>
            </Card>
          )}

          {/* Add Note Form */}
          <Card>
            <CardHeader>
              <CardTitle>নোট যোগ করুন</CardTitle>
            </CardHeader>
            <CardContent>
              <form action={handleAddNote} className="space-y-3">
                <input type="hidden" name="reportId" value={report.id} />

                <textarea
                  name="note"
                  placeholder="আপনার নোট..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                  rows={3}
                  required
                />

                <button
                  type="submit"
                  className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium transition-colors"
                >
                  নোট যোগ করুন
                </button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
