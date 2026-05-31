// components/citizen/report-details/AIVerdict.tsx
import type { ReportDetail } from "@/lib/schemas/citizen/report-details";

interface AIVerdictProps {
  report: Pick<
    ReportDetail,
    "ai_verdict" | "ai_verified" | "ai_confidence_score" | "ai_checked_at"
  >;
}

export function AIVerdict({ report }: AIVerdictProps) {
  if (!report.ai_verdict) return null;

  const isVerified = report.ai_verified === true;
  const isRejected = report.ai_verified === false;

  const styles = isVerified
    ? {
        wrap: "bg-blue-50 border-blue-200",
        title: "text-blue-700",
        body: "text-blue-700",
      }
    : isRejected
      ? {
          wrap: "bg-red-50 border-red-200",
          title: "text-red-700",
          body: "text-red-600",
        }
      : {
          wrap: "bg-gray-50 border-gray-200",
          title: "text-gray-700",
          body: "text-gray-600",
        };

  return (
    <div className={`rounded-xl border p-4 space-y-2 ${styles.wrap}`}>
      <div className="flex items-center justify-between flex-wrap gap-2">
        <p
          className={`text-xs font-semibold flex items-center gap-1 ${styles.title}`}
        >
          🤖 AI বিশ্লেষণ
          {isVerified && (
            <span className="ml-1 bg-blue-200 text-blue-800 text-[10px] px-1.5 py-0.5 rounded-full">
              যাচাইকৃত
            </span>
          )}
          {isRejected && (
            <span className="ml-1 bg-red-200 text-red-800 text-[10px] px-1.5 py-0.5 rounded-full">
              প্রত্যাখ্যাত
            </span>
          )}
        </p>

        {report.ai_confidence_score != null && (
          <div className="flex items-center gap-2">
            <div className="h-1.5 w-20 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${isVerified ? "bg-blue-500" : "bg-red-400"}`}
                style={{ width: `${report.ai_confidence_score}%` }}
              />
            </div>
            <span className="text-[11px] text-gray-400">
              {report.ai_confidence_score}% আস্থা
            </span>
          </div>
        )}
      </div>

      <p className={`text-sm leading-relaxed ${styles.body}`}>
        {report.ai_verdict}
      </p>

      {report.ai_checked_at && (
        <p className="text-[11px] text-gray-400">
          {new Date(report.ai_checked_at).toLocaleString("bn-BD", {
            year: "numeric",
            month: "short",
            day: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      )}
    </div>
  );
}
