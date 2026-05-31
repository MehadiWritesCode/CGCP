// components/citizen/report-details/ResolutionNote.tsx
import { CheckCircle2 } from "lucide-react";
import type { ReportDetail } from "@/lib/schemas/citizen/report-details";

interface ResolutionNoteProps {
  note: string;
  resolvedAt: ReportDetail["resolved_at"];
}

export function ResolutionNote({ note, resolvedAt }: ResolutionNoteProps) {
  return (
    <div className="bg-green-50 border border-green-200 rounded-xl p-4 space-y-1.5">
      <p className="text-xs font-semibold text-green-700 flex items-center gap-1.5">
        <CheckCircle2 className="w-3.5 h-3.5" />
        সমাধানের বিবরণ
      </p>
      <p className="text-sm text-green-700 leading-relaxed">{note}</p>
      {resolvedAt && (
        <p className="text-xs text-green-500">
          {new Date(resolvedAt).toLocaleDateString("bn-BD", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>
      )}
    </div>
  );
}
