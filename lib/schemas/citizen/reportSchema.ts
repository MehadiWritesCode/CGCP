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

import { z } from "zod";

import { createT, type Translator } from "@/lib/i18n/translate";

/** Builds the schema with error messages in the given language. */
export function createReportSchema(t: Translator) {
  return z.object({
    title: z
      .string()
      .min(5, t("v.rTitleMin"))
      .max(150, t("v.rTitleMax")),
    description: z.string().min(20, t("v.rDescMin")),
    division: z.string().min(1, t("v.rDivision")),
    district: z.string().min(1, t("v.rDistrict")),
    upazila: z.string().min(1, t("v.rUpazila")),
    union_or_ward: z.string().min(1, t("v.rUnion")),
    address: z.string().min(1, t("v.rAddress")),
    is_anonymous: z.boolean().default(false),
    is_emergency: z.boolean().default(false),
  });
}

/** Default (Bangla) schema — kept for backwards compatibility. */
export const reportSchema = createReportSchema(createT("bn"));

export type ReportFormData = z.infer<typeof reportSchema>;
