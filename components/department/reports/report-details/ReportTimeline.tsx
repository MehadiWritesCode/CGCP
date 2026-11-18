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

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { bn } from "date-fns/locale";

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

type ReportStatus =
  | "pending"
  | "ai_rejected"
  | "ai_verified"
  | "assigned"
  | "in_progress"
  | "resolved"
  | "closed"
  | "reopened";

interface Update {
  id: string;
  old_status?: ReportStatus | null;
  new_status: ReportStatus;
  note?: string | null;
  updated_by_name: string;
  created_at: string;
}

interface ReportTimelineProps {
  updates: Update[];
}

export function ReportTimeline({ updates }: ReportTimelineProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>সময়রেখা</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {updates.length === 0 ? (
            <p className="text-gray-600 text-sm">কোনো আপডেট নেই</p>
          ) : (
            updates.map((update, idx) => (
              <div key={update.id} className="flex gap-4">
                <div className="flex flex-col items-center">
                  <div className="w-3 h-3 rounded-full bg-green-600" />
                  {idx < updates.length - 1 && (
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
                    {format(new Date(update.created_at), "dd MMM yyyy, HH:mm", {
                      locale: bn,
                    })}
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
  );
}
