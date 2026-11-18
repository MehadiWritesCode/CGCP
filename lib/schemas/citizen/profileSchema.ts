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

export const addressSchema = z.object({
  division: z.string().optional(),
  district: z.string().optional(),
  upazila: z.string().optional(),
  union_or_ward: z.string().optional(),
  village_or_area: z.string().optional(),
  road_or_house: z.string().optional(),
  postal_code: z
    .string()
    .regex(/^\d{4}$/, "পোস্টাল কোড ৪ সংখ্যার হতে হবে")
    .optional()
    .or(z.literal("")),
});

// ProfileForm (update) schema
export const updateProfileSchema = addressSchema.extend({
  full_name: z.string().min(2, "নাম কমপক্ষে ২ অক্ষরের হতে হবে"),
  phone: z
    .string()
    .regex(/^(\+880|880|0)?1[3-9]\d{8}$/, "সঠিক বাংলাদেশি নম্বর দিন")
    .optional()
    .or(z.literal("")),
  date_of_birth: z.string().optional(),
  gender: z.string().optional(),
});

// ProfileCompleteForm (onboarding) schema — address fields required
export const completeProfileSchema = addressSchema
  .extend({
    national_id: z.string().refine((v) => [10, 13, 17].includes(v.length), {
      message: "NID ১০, ১৩ বা ১৭ সংখ্যার হতে হবে",
    }),
    date_of_birth: z.string().min(1, "জন্ম তারিখ দিন"),
    gender: z.string().min(1, "লিঙ্গ নির্বাচন করুন"),
  })
  .merge(
    z.object({
      division: z.string().min(1, "বিভাগ নির্বাচন করুন"),
      district: z.string().min(1, "জেলা নির্বাচন করুন"),
      upazila: z.string().min(1, "উপজেলা নির্বাচন করুন"),
      union_or_ward: z.string().min(1, "ইউনিয়ন নির্বাচন করুন"),
    }),
  );

export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;
export type CompleteProfileFormData = z.infer<typeof completeProfileSchema>;
