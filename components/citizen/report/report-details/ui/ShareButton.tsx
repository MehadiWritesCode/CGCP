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

// components/citizen/report-details/ShareButton.tsx
"use client";

import { useState } from "react";
import { Share2, Check, Copy, Link as LinkIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface ShareButtonProps {
  reportId: string;
  title: string;
}

export function ShareButton({ reportId, title }: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const reportUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/report/${reportId}`
      : `/report/${reportId}`;

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(reportUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback for older browsers
      const el = document.createElement("textarea");
      el.value = reportUrl;
      document.body.appendChild(el);
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  async function handleNativeShare() {
    if (navigator.share) {
      await navigator.share({
        title: `রিপোর্ট: ${title}`,
        text: `এই রিপোর্টটি দেখুন: ${title}`,
        url: reportUrl,
      });
    }
  }

  const hasNativeShare = typeof navigator !== "undefined" && !!navigator.share;

  if (hasNativeShare) {
    return (
      <Button
        variant="outline"
        size="sm"
        onClick={handleNativeShare}
        className="gap-1.5 text-gray-600"
      >
        <Share2 className="w-3.5 h-3.5" />
        শেয়ার
      </Button>
    );
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-1.5 text-gray-600">
          <Share2 className="w-3.5 h-3.5" />
          শেয়ার
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        <DropdownMenuItem onClick={handleCopy} className="gap-2 cursor-pointer">
          {copied ? (
            <Check className="w-3.5 h-3.5 text-green-500" />
          ) : (
            <Copy className="w-3.5 h-3.5" />
          )}
          {copied ? "কপি হয়েছে!" : "লিঙ্ক কপি করুন"}
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <a
            href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(reportUrl)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="gap-2 cursor-pointer flex items-center"
          >
            <LinkIcon className="w-3.5 h-3.5" />
            Facebook-এ শেয়ার
          </a>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
