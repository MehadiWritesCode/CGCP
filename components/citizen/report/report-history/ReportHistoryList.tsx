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

// components/citizen/report/report-history/ReportHistoryList.tsx

"use client";

import { useState } from "react";
import Link from "next/link";
import { Loader2, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ReportHistoryRow } from "@/lib/schemas/citizen/report-history";
import { ReportHistoryItem } from "./ReportHistoryItem";
import { useLocale, useT } from "@/lib/i18n/client";
import { localizeDigits } from "@/lib/i18n/translate";

interface Props {
  /** First page, rendered on the server. */
  reports: ReportHistoryRow[];
  hasMore: boolean;
  total: number;
}

export function ReportHistoryList({ reports, hasMore, total }: Props) {
  const t = useT();
  const locale = useLocale();
  // Only the pages loaded *after* the first one live in client state, so a
  // server refresh of `reports` (e.g. after revalidation) is never shadowed.
  const [extra, setExtra] = useState<ReportHistoryRow[]>([]);
  const [more, setMore] = useState(hasMore);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);

  // Reset client-loaded pages when the server sends fresh first-page data
  // (React-recommended "adjust state during render" pattern, no effect needed).
  const [source, setSource] = useState({ reports, hasMore });
  if (source.reports !== reports || source.hasMore !== hasMore) {
    setSource({ reports, hasMore });
    setExtra([]);
    setMore(hasMore);
    setError(false);
  }

  const firstIds = new Set(reports.map((r) => r.id));
  const items = [...reports, ...extra.filter((r) => !firstIds.has(r.id))];

  async function loadMore() {
    if (loading) return;
    setLoading(true);
    setError(false);
    try {
      const res = await fetch(`/api/reports?offset=${items.length}`, {
        cache: "no-store",
      });
      if (!res.ok) throw new Error(String(res.status));
      const data: { reports: ReportHistoryRow[]; hasMore: boolean } =
        await res.json();
      setExtra((prev) => [...prev, ...data.reports]);
      setMore(data.hasMore);
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  }

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-xl border border-gray-100">
        <div className="px-4 py-3.5 border-b border-gray-100">
          <h2 className="font-semibold text-gray-800 text-sm">
            {t("rh.allReports", { total: localizeDigits(0, locale) })}
          </h2>
        </div>
        <div className="text-center py-16">
          <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-3">
            <Search className="w-6 h-6 text-gray-300" />
          </div>
          <p className="text-sm text-gray-400">{t("rh.empty")}</p>
          <Link href="/report/new">
            <Button
              variant="outline"
              className="mt-4 text-sm text-green-600 border-green-200"
            >
              {t("rh.first")}
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl border border-gray-100">
      <div className="px-4 py-3.5 border-b border-gray-100 flex items-center justify-between">
        <h2 className="font-semibold text-gray-800 text-sm">
          {t("rh.allReports", { total: localizeDigits(total, locale) })}
        </h2>
      </div>

      <div className="divide-y divide-gray-50">
        {items.map((report) => (
          <ReportHistoryItem key={report.id} report={report} />
        ))}
      </div>

      {(more || error) && (
        <div className="p-3 border-t border-gray-50 text-center">
          {error && (
            <p className="text-xs text-red-500 mb-2">
              {t("rh.loadError")}
            </p>
          )}
          <Button
            variant="outline"
            onClick={loadMore}
            disabled={loading}
            className="w-full sm:w-auto text-sm"
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin" />
                {t("common.loading")}
              </span>
            ) : (
              t("rh.loadMore")
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
