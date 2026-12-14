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

export function createAddressSchema(t: Translator) {
  return z.object({
    division: z.string().optional(),
    district: z.string().optional(),
    upazila: z.string().optional(),
    union_or_ward: z.string().optional(),
    village_or_area: z.string().optional(),
    road_or_house: z.string().optional(),
    postal_code: z
      .string()
      .regex(/^\d{4}$/, t("v.pPostal"))
      .optional()
      .or(z.literal("")),
  });
}

// ProfileForm (update) schema
export function createUpdateProfileSchema(t: Translator) {
  return createAddressSchema(t).extend({
    full_name: z.string().min(2, t("v.pName")),
    phone: z
      .string()
      .regex(/^(\+880|880|0)?1[3-9]\d{8}$/, t("v.pPhone"))
      .optional()
      .or(z.literal("")),
    date_of_birth: z.string().optional(),
    gender: z.string().optional(),
  });
}

// ProfileCompleteForm (onboarding) schema — address fields required
export function createCompleteProfileSchema(t: Translator) {
  return createAddressSchema(t)
    .extend({
      national_id: z.string().refine((v) => [10, 13, 17].includes(v.length), {
        message: t("v.pNid"),
      }),
      date_of_birth: z.string().min(1, t("v.pDob")),
      gender: z.string().min(1, t("v.pGender")),
    })
    .merge(
      z.object({
        division: z.string().min(1, t("v.rDivision")),
        district: z.string().min(1, t("v.rDistrict")),
        upazila: z.string().min(1, t("v.rUpazila")),
        union_or_ward: z.string().min(1, t("v.pUnion")),
      }),
    );
}

// Default (Bangla) schemas — kept for backwards compatibility.
const bnT = createT("bn");
export const addressSchema = createAddressSchema(bnT);
export const updateProfileSchema = createUpdateProfileSchema(bnT);
export const completeProfileSchema = createCompleteProfileSchema(bnT);

export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;
export type CompleteProfileFormData = z.infer<typeof completeProfileSchema>;
