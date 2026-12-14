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

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Bot } from "lucide-react";
import { getT } from "@/lib/i18n/server";

export default async function CTASection() {
  const t = await getT();

  return (
    <section className="border-t border-gray-100 bg-white py-12 sm:py-16">
      <div className="max-w-xl mx-auto px-4 sm:px-6 text-center">
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-3">
          {t("cta.eyebrow")}
        </p>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
          {t("cta.heading")}
        </h2>
        <p className="text-gray-400 text-sm mb-7">
          {t("cta.sub")}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/register" className="w-full sm:w-auto">
            <Button className="h-11 px-9 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold w-full shadow-sm shadow-green-200">
              {t("cta.register")}
            </Button>
          </Link>
          <Link href="/chatbot" className="w-full sm:w-auto">
            <Button
              variant="outline"
              className="h-11 px-9 text-sm text-green-600 border-green-200 hover:bg-green-50 w-full gap-2"
            >
              <Bot className="w-4 h-4" />
              {t("hero.ctaAi")}
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
}
