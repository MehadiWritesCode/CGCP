// components/citizen/report-details/ReportHeader.tsx
import {
  Calendar,
  MapPin,
  Eye,
  ThumbsUp,
  AlertTriangle,
  EyeOff,
} from "lucide-react";
import { STATUS_CONFIG, CATEGORY_LABEL } from "./constants";
import type { ReportDetail } from "@/lib/schemas/citizen/report-details";

interface ReportHeaderProps {
  report: ReportDetail;
}

export function ReportHeader({ report }: ReportHeaderProps) {
  const status = STATUS_CONFIG[report.status];
  const categoryLabel = CATEGORY_LABEL[report.category] ?? report.category;

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-3">
      {/* Badges row */}
      <div className="flex items-center gap-2 flex-wrap">
        <span
          className={`inline-flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${status.bg} ${status.color}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${status.dotColor}`} />
          {status.label}
        </span>

        {report.is_emergency && (
          <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-red-100 text-red-700 flex items-center gap-1">
            <AlertTriangle className="w-3 h-3" />
            জরুরি
          </span>
        )}

        {report.is_anonymous && (
          <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-purple-100 text-purple-700 flex items-center gap-1">
            <EyeOff className="w-3 h-3" />
            গোপন
          </span>
        )}
      </div>

      {/* Title */}
      <h1 className="text-lg font-bold text-gray-900 leading-snug">
        {report.title}
      </h1>

      {/* Meta */}
      <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-gray-500">
        <span className="flex items-center gap-1">
          <Calendar className="w-3.5 h-3.5 shrink-0" />
          {new Date(report.created_at).toLocaleDateString("bn-BD", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </span>

        {report.address && (
          <span className="flex items-center gap-1">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            {report.address}
            {report.upazila ? `, ${report.upazila}` : ""}
          </span>
        )}

        <span className="flex items-center gap-1">
          <Eye className="w-3.5 h-3.5 shrink-0" />
          {(report.view_count + 1).toLocaleString("bn-BD")} বার দেখা হয়েছে
        </span>

        <span className="flex items-center gap-1">
          <ThumbsUp className="w-3.5 h-3.5 shrink-0" />
          {report.upvote_count.toLocaleString("bn-BD")} সমর্থন
        </span>
      </div>

      {/* Category pill */}
      <div>
        <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">
          {categoryLabel}
        </span>
        {report.sub_category && (
          <span className="ml-1.5 text-xs bg-gray-50 text-gray-500 px-2.5 py-1 rounded-full border border-gray-200">
            {report.sub_category}
          </span>
        )}
      </div>
    </div>
  );
}
