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

// components/citizen/report-details/UpvoteButton.tsx
"use client";

import { useState, useTransition } from "react";
import { ThumbsUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toggleUpvoteAction } from "@/app/(citizen)/report/[id]/actions";
import { toast } from "sonner";
import { useLocale, useT } from "@/lib/i18n/client";
import { dateLocale } from "@/lib/i18n/translate";

interface UpvoteButtonProps {
  reportId: string;
  initialCount: number;
  initialUpvoted: boolean;
}

export function UpvoteButton({
  reportId,
  initialCount,
  initialUpvoted,
}: UpvoteButtonProps) {
  const t = useT();
  const locale = useLocale();
  const [upvoted, setUpvoted] = useState(initialUpvoted);
  const [count, setCount] = useState(initialCount);
  const [isPending, startTransition] = useTransition();

  function handleToggle() {
    // Optimistic update
    const wasUpvoted = upvoted;
    setUpvoted(!wasUpvoted);
    setCount((c) => (wasUpvoted ? Math.max(0, c - 1) : c + 1));

    startTransition(async () => {
      const result = await toggleUpvoteAction(reportId);
      if (!result.success) {
        // Rollback
        setUpvoted(wasUpvoted);
        setCount(initialCount);
        toast.error(result.error);
      } else {
        setUpvoted(result.upvoted);
        setCount(result.newCount);
      }
    });
  }

  return (
    <Button
      variant={upvoted ? "default" : "outline"}
      size="sm"
      onClick={handleToggle}
      disabled={isPending}
      className={`gap-1.5 transition-all ${
        upvoted
          ? "bg-blue-600 hover:bg-blue-700 text-white border-blue-600"
          : "text-gray-600 hover:text-blue-600 hover:border-blue-300"
      }`}
    >
      <ThumbsUp
        className={`w-3.5 h-3.5 transition-transform ${
          upvoted ? "scale-110" : ""
        }`}
      />
      {t("rd.supports", { n: count.toLocaleString(dateLocale(locale)) })}
    </Button>
  );
}
