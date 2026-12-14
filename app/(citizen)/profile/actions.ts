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
import { revalidatePath } from "next/cache";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { getT } from "@/lib/i18n/server";
import type { Translator } from "@/lib/i18n/translate";

function makeUpdateProfileSchema(t: Translator) {
  return z.object({
    full_name: z.string().min(2, t("v.pName")),
    phone: z
      .string()
      .regex(/^(\+880|880|0)?1[3-9]\d{8}$/, t("v.pPhone"))
      .optional()
      .or(z.literal("")),
    date_of_birth: z.string().optional(),
    gender: z.enum(["male", "female", "other"]).optional().or(z.literal("")),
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

export type UpdateProfileState = {
  success: boolean;
  message: string;
  errors?: Partial<
    Record<keyof z.infer<ReturnType<typeof makeUpdateProfileSchema>>, string>
  >;
};

export async function updateProfileAction(
  _prev: UpdateProfileState,
  formData: FormData,
): Promise<UpdateProfileState> {
  const t = await getT();
  // 1. Auth — always verify server-side
  const supabase = await createClient();
  const user = await getCurrentUser();

  if (!user) {
    return { success: false, message: t("server.unauthorized") };
  }

  // 2. Parse & validate
  const raw = {
    full_name: formData.get("full_name"),
    phone: formData.get("phone"),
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

  const parsed = makeUpdateProfileSchema(t).safeParse(raw);

  if (!parsed.success) {
    const errors: UpdateProfileState["errors"] = {};
    for (const [key, issues] of Object.entries(
      parsed.error.flatten().fieldErrors,
    )) {
      errors[key as keyof typeof errors] = issues?.[0];
    }
    return { success: false, message: t("server.formInvalid"), errors };
  }

  const data = parsed.data;

  // 3. DB update — id always from server auth, never from client
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: data.full_name,
      phone: data.phone || null,
      date_of_birth: data.date_of_birth || null,
      gender: (data.gender as "male" | "female" | "other") || null,
      division: data.division || null,
      district: data.district || null,
      upazila: data.upazila || null,
      union_or_ward: data.union_or_ward || null,
      village_or_area: data.village_or_area || null,
      road_or_house: data.road_or_house || null,
      postal_code: data.postal_code || null,
    })
    .eq("id", user.id); // ← server auth থেকে, client input না

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath("/profile");
  // name/avatar appear in the Topbar on many pages → clear cached copies of all of them
  revalidatePath("/", "layout");
  return { success: true, message: t("pf.updated") };
}
