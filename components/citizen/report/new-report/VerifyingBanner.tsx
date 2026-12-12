"use client";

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

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";

interface Props {
  reportId: string;
  active: boolean;
}

// Backoff schedule (ms). The last value repeats until MAX_WAIT_MS.
const DELAYS = [2000, 3000, 3000, 5000, 5000, 8000];
const MAX_WAIT_MS = 3 * 60 * 1000;

export function VerifyingBanner({ reportId, active }: Props) {
  const router = useRouter();

  useEffect(() => {
    if (!active) return;

    let cancelled = false;
    let inFlight = false;
    let attempt = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const startedAt = Date.now();
    const controller = new AbortController();

    const schedule = () => {
      if (cancelled || Date.now() - startedAt > MAX_WAIT_MS) return;
      const delay = DELAYS[Math.min(attempt++, DELAYS.length - 1)];
      timer = setTimeout(tick, delay);
    };

    const tick = async () => {
      if (cancelled || inFlight) return;
      // Don't poll while the tab is in the background; resume on visibilitychange.
      if (document.visibilityState === "hidden") return;

      inFlight = true;
      try {
        const res = await fetch(`/api/reports/${reportId}/status`, {
          cache: "no-store",
          signal: controller.signal,
        });
        // 401/404/5xx → stop polling quietly; the page itself stays usable.
        if (!res.ok) return;

        const data: { ai_checked_at?: string | null } = await res.json();
        if (data.ai_checked_at) {
          // Verification finished → a single server refresh to pull the result.
          router.refresh();
          return;
        }
      } catch {
        if (controller.signal.aborted) return;
      } finally {
        inFlight = false;
      }
      schedule();
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible" && !inFlight) {
        if (timer) clearTimeout(timer);
        void tick();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    schedule();

    return () => {
      cancelled = true;
      controller.abort();
      if (timer) clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [active, reportId, router]);

  if (!active) return null;

  return (
    <div className="rounded-xl border border-blue-200 bg-blue-50 p-4 flex items-start gap-3">
      <Loader2 className="w-5 h-5 text-blue-600 animate-spin shrink-0 mt-0.5" />
      <div>
        <p className="text-sm font-semibold text-blue-800">
          রিপোর্ট জমা হয়েছে — AI যাচাই চলছে
        </p>
        <p className="text-xs text-blue-600 mt-0.5">
          আপনার রিপোর্টটি যাচাইয়ের জন্য পাঠানো হয়েছে। ফলাফল এলে এই পেজ নিজে
          থেকেই আপডেট হবে, আপনাকে অপেক্ষা করতে হবে না।
        </p>
      </div>
    </div>
  );
}
