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
import { CheckCircle2 } from "lucide-react";

interface AiVerdictData {
  is_genuine: boolean;
  confidence_score: number;
  verdict: string;
}

interface AiVerdictProps {
  aiVerdict: AiVerdictData;
}

export function AiVerdict({ aiVerdict }: AiVerdictProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5" />
          AI যাচাই ফলাফল
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
          <span className="font-medium text-green-900">প্রকৃত রিপোর্ট</span>
          <span className="text-green-700 font-bold">
            {aiVerdict.is_genuine ? "হ্যাঁ" : "না"}
          </span>
        </div>
        <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg border border-blue-200">
          <span className="font-medium text-blue-900">আত্মবিশ্বাসের স্তর</span>
          <span className="text-blue-700 font-bold">
            {Math.round(aiVerdict.confidence_score * 100)}%
          </span>
        </div>
        <div className="p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-700">{aiVerdict.verdict}</p>
        </div>
      </CardContent>
    </Card>
  );
}
