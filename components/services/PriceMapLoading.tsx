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

import { useT } from "@/lib/i18n/client";

/** Fallback shown while the price map chunk loads (follows the active language). */
export default function PriceMapLoading() {
  const t = useT();
  return (
    <div className="p-6 text-center text-sm text-gray-500">
      {t("bazar.mapLoading")}
    </div>
  );
}
