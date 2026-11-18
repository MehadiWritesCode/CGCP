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

// components/citizen/report/report-details/ui/DownloadPdfButton.tsx
"use client";

import { useState } from "react";
import { FileDown, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

interface DownloadPdfButtonProps {
  reportId: string;
}

export function DownloadPdfButton({ reportId }: DownloadPdfButtonProps) {
  const [loading, setLoading] = useState(false);

  async function handleDownload() {
    setLoading(true);
    try {
      const res = await fetch(`/report/${reportId}/pdf`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      if (!res.ok) {
        let errorMessage = "পিডিএফ তৈরি করতে ব্যর্থ হয়েছে।";

        try {
          const body = await res.json();
          errorMessage = body?.error ?? errorMessage;
        } catch {
          // Response is not JSON, use default error message
        }

        toast.error(errorMessage);
        return;
      }

      const blob = await res.blob();

      // Validate that we got a PDF
      if (!blob.type.includes("pdf")) {
        toast.error("অবৈধ পিডিএফ ফাইল পাওয়া গেছে।");
        return;
      }

      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `cgcp-report-${reportId.slice(0, 8)}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      toast.success("পিডিএফ সফলভাবে ডাউনলোড হয়েছে।");
    } catch (err) {
      console.error("[DownloadPdfButton]", err);
      toast.error("পিডিএফ ডাউনলোড করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleDownload}
      disabled={loading}
      className="gap-1.5 text-gray-600"
      title="রিপোর্টটি পিডিএফ হিসাবে ডাউনলোড করুন"
    >
      {loading ? (
        <Loader2 className="w-3.5 h-3.5 animate-spin" />
      ) : (
        <FileDown className="w-3.5 h-3.5" />
      )}
      {loading ? "তৈরি হচ্ছে..." : "পিডিএফ ডাউনলোড"}
    </Button>
  );
}
