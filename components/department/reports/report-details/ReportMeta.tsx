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

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { bn } from "date-fns/locale";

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

interface ReportMetaProps {
  createdAt: string;
  upvoteCount: number;
  status: string;
}

export function ReportMeta({
  createdAt,
  upvoteCount,
  status,
}: ReportMetaProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>রিপোর্ট তথ্য</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 text-sm">
        <div className="flex items-center justify-between">
          <span className="text-gray-600">তৈরি করা হয়েছে</span>
          <span className="font-medium">
            {format(new Date(createdAt), "dd MMM yyyy", { locale: bn })}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-600">প্রতিক্রিয়া</span>
          <span className="font-medium">{upvoteCount}</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-600">অবস্থা</span>
          <Badge className={statusColors[status]}>{statusLabels[status]}</Badge>
        </div>
      </CardContent>
    </Card>
  );
}
