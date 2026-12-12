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

const DEDUPE_MS = 30 * 60 * 1000; // count a report at most once per 30 min per tab session

/** Fires a single "view" ping per visit. Renders nothing. */
export function ReportViewTracker({ reportId }: { reportId: string }) {
  useEffect(() => {
    const key = `rv:${reportId}`;
    try {
      const last = Number(sessionStorage.getItem(key) ?? 0);
      if (Date.now() - last < DEDUPE_MS) return;
      sessionStorage.setItem(key, String(Date.now()));
    } catch {
      // sessionStorage unavailable (private mode etc.) — still send once per mount
    }

    fetch(`/api/reports/${reportId}/view`, {
      method: "POST",
      keepalive: true,
    }).catch(() => {});
  }, [reportId]);

  return null;
}
