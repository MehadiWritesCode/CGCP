"use server";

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
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

const completeProfileSchema = z.object({
  national_id: z.string().refine((v) => [10, 13, 17].includes(v.length), {
    message: "NID ১০, ১৩ বা ১৭ সংখ্যার হতে হবে",
  }),
  date_of_birth: z.string().min(1, "জন্ম তারিখ দিন"),
  gender: z.enum(["male", "female", "other"], {
    errorMap: () => ({ message: "লিঙ্গ নির্বাচন করুন" }),
  }),
  division: z.string().min(1, "বিভাগ নির্বাচন করুন"),
  district: z.string().min(1, "জেলা নির্বাচন করুন"),
  upazila: z.string().min(1, "উপজেলা নির্বাচন করুন"),
  union_or_ward: z.string().min(1, "ইউনিয়ন নির্বাচন করুন"),
  village_or_area: z.string().optional(),
  road_or_house: z.string().optional(),
  postal_code: z
    .string()
    .regex(/^\d{4}$/, "পোস্টাল কোড ৪ সংখ্যার হতে হবে")
    .optional()
    .or(z.literal("")),
});

export type CompleteProfileState = {
  success: boolean;
  message: string;
  errors?: Partial<Record<keyof z.infer<typeof completeProfileSchema>, string>>;
};

export async function completeProfileAction(
  _prev: CompleteProfileState,
  formData: FormData,
): Promise<CompleteProfileState> {
  // 1. Auth
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { success: false, message: "অননুমোদিত অ্যাক্সেস" };
  }

  // 2. Validate
  const raw = {
    national_id: formData.get("national_id"),
    date_of_birth: formData.get("date_of_birth"),
    gender: formData.get("gender"),
    division: formData.get("division"),
    district: formData.get("district"),
    upazila: formData.get("upazila"),
    union_or_ward: formData.get("union_or_ward"),
    village_or_area: formData.get("village_or_area"),
    road_or_house: formData.get("road_or_house"),
    postal_code: formData.get("postal_code"),
  };

  const parsed = completeProfileSchema.safeParse(raw);

  if (!parsed.success) {
    const errors: CompleteProfileState["errors"] = {};
    for (const [key, issues] of Object.entries(
      parsed.error.flatten().fieldErrors,
    )) {
      errors[key as keyof typeof errors] = issues?.[0];
    }
    return { success: false, message: "ফর্ম যাচাই ব্যর্থ হয়েছে", errors };
  }

  const data = parsed.data;

  // 3. Check NID not already set (prevent overwrite)
  const { data: existing } = await supabase
    .from("profiles")
    .select("national_id")
    .eq("id", user.id)
    .single();

  if (existing?.national_id) {
    return { success: false, message: "NID ইতোমধ্যে সেট করা আছে" };
  }

  // 4. Update
  const { error } = await supabase
    .from("profiles")
    .update({
      national_id: data.national_id,
      date_of_birth: data.date_of_birth,
      gender: data.gender,
      division: data.division,
      district: data.district,
      upazila: data.upazila,
      union_or_ward: data.union_or_ward,
      village_or_area: data.village_or_area || null,
      road_or_house: data.road_or_house || null,
      postal_code: data.postal_code || null,
      is_profile_complete: true,
    })
    .eq("id", user.id);

  if (error) {
    return { success: false, message: error.message };
  }

  redirect("/dashboard");
}
