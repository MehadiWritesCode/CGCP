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

export const reportSchema = z.object({
  title: z
    .string()
    .min(5, "শিরোনাম কমপক্ষে ৫ অক্ষরের হতে হবে")
    .max(150, "শিরোনাম ১৫০ অক্ষরের বেশি হবে না"),
  description: z.string().min(20, "বিবরণ কমপক্ষে ২০ অক্ষরের হতে হবে"),
  division: z.string().min(1, "বিভাগ নির্বাচন করুন"),
  district: z.string().min(1, "জেলা নির্বাচন করুন"),
  upazila: z.string().min(1, "উপজেলা নির্বাচন করুন"),
  union_or_ward: z.string().min(1, "ইউনিয়ন / ওয়ার্ড নির্বাচন করুন"),
  address: z.string().min(1, "বিস্তারিত ঠিকানা দেওয়া আবশ্যক"),
  is_anonymous: z.boolean().default(false),
  is_emergency: z.boolean().default(false),
});

export type ReportFormData = z.infer<typeof reportSchema>;
