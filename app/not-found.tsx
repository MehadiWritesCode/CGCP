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

// app/not-found.tsx
import Link from "next/link";
import { FileSearch, Home, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getT } from "@/lib/i18n/server";

export default async function NotFound() {
  const t = await getT();

  return (
    <div className="flex flex-col min-h-screen bg-gray-50 items-center justify-center px-6 text-center">
      {/* Icon */}
      <div className="w-20 h-20 rounded-2xl bg-blue-50 flex items-center justify-center mb-6">
        <FileSearch className="w-10 h-10 text-blue-400" />
      </div>

      {/* Text */}
      <h1 className="text-2xl font-bold text-gray-900 mb-2">{t("nf.title")}</h1>
      <p className="text-gray-500 text-sm leading-relaxed max-w-xs mb-8">
        {t("nf.body")}
      </p>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-xs">
        <Link href="/" className="w-full">
          <Button className="w-full gap-2 bg-blue-600 hover:bg-blue-700">
            <Home className="w-4 h-4" />
            {t("nf.home")}
          </Button>
        </Link>
        <Link href="/report/history" className="w-full">
          <Button variant="outline" className="w-full gap-2">
            <ArrowLeft className="w-4 h-4" />
            {t("nf.reports")}
          </Button>
        </Link>
      </div>

      {/* Error code */}
      <p className="mt-10 text-xs text-gray-300 font-mono">{t("nf.code")}</p>
    </div>
  );
}
