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
import { NextResponse } from "next/server";

async function getUserDashboardPath(userId: string): Promise<string> {
  const supabase = await createClient();

  const { data: profile, error } = await supabase
    .from("profiles")
    .select("role, is_profile_complete")
    .eq("id", userId)
    .single();

  if (error || !profile) return "/profile/complete";
  if (!profile.is_profile_complete) return "/profile/complete";

  const departmentRoles = [
    "police",
    "urban_local",
    "fire_service",
    "health",
    "education",
  ];
  if (profile.role === "admin") return "/admin/dashboard";
  if (departmentRoles.includes(profile.role)) return "/department/dashboard";
  return "/dashboard";
}

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);

    if (!error && data.user) {
      const dashboardPath = await getUserDashboardPath(data.user.id);
      return NextResponse.redirect(`${origin}${dashboardPath}`);
    }
  }

  return NextResponse.redirect(`${origin}/auth/login?error=oauth_failed`);
}
