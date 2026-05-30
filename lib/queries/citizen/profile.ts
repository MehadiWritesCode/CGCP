import { createClient } from "@/lib/supabase/server";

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

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) return null;

  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (error || !data) return null;

  return data as ProfileData;
}
