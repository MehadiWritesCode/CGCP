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

import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";

export interface ProfileData {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  date_of_birth: string | null;
  gender: string | null;
  national_id: string | null;
  division: string | null;
  district: string | null;
  upazila: string | null;
  union_or_ward: string | null;
  village_or_area: string | null;
  road_or_house: string | null;
  postal_code: string | null;
  avatar_url: string | null;
  is_verified: boolean;
  is_profile_complete: boolean;
  total_reports: number;
  created_at: string;
}

export async function getMyProfile(): Promise<ProfileData | null> {
  const supabase = await createClient();

  const user = await getCurrentUser();

  if (!user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error || !data) return null;

  return data as ProfileData;
}

export type ProfileLocation = Pick<
  ProfileData,
  "division" | "district" | "upazila" | "union_or_ward"
>;

/** Only the 4 location columns - used by the new-report page. */
export async function getMyProfileLocation(): Promise<ProfileLocation | null> {
  const supabase = await createClient();
  const user = await getCurrentUser();
  if (!user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("division, district, upazila, union_or_ward")
    .eq("id", user.id)
    .single();

  if (error || !data) return null;
  return data;
}
