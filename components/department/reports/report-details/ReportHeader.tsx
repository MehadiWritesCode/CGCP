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
import { ChevronLeft } from "lucide-react";
import Link from "next/link";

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

interface ReportHeaderProps {
  title: string;
  subCategory: string;
  status: string;
}

export function ReportHeader({
  title,
  subCategory,
  status,
}: ReportHeaderProps) {
  return (
    <div className="flex items-center gap-4 mb-8">
      <Link
        href="/department/assigned-reports"
        className="p-2 hover:bg-gray-100 rounded-lg"
      >
        <ChevronLeft className="w-5 h-5" />
      </Link>
      <div className="flex-1">
        <h1 className="text-3xl font-bold text-gray-900">{title}</h1>
        <p className="text-gray-600 mt-1">{subCategory}</p>
      </div>
      <Badge className={statusColors[status]}>{statusLabels[status]}</Badge>
    </div>
  );
}
