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

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function getDepartmentProfile() {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    },
  );

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return null;

    // Get current user profile
    const { data: profile } = await supabase
      .from("profiles")
      .select(
        "id, full_name, email, phone, role, designation, department_id, employee_id",
      )
      .eq("id", user.id)
      .single();

    if (!profile?.department_id) return null;

    // Get department details
    const { data: department } = await supabase
      .from("departments")
      .select("*")
      .eq("id", profile.department_id)
      .single();

    // Get staff count
    const { data: staffCount } = await supabase
      .from("profiles")
      .select("id")
      .eq("department_id", profile.department_id);

    // Get report stats
    const { data: reportStats } = await supabase
      .from("reports")
      .select("status")
      .eq("assigned_dept_id", profile.department_id);

    const stats = {
      total: reportStats?.length || 0,
      assigned: reportStats?.filter((r) => r.status === "assigned").length || 0,
      in_progress:
        reportStats?.filter((r) => r.status === "in_progress").length || 0,
      resolved: reportStats?.filter((r) => r.status === "resolved").length || 0,
      staffCount: staffCount?.length || 0,
    };

    return {
      user: profile,
      department,
      stats,
    };
  } catch (error) {
    console.error("Error fetching department profile:", error);
    return null;
  }
}

export async function updateDepartmentProfile(data: {
  name?: string;
  address?: string;
  division?: string;
  district?: string;
  head_name?: string;
  head_email?: string;
  head_phone?: string;
}) {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    },
  );

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { success: false, message: "অনুমতি নেই" };

    const { data: profile } = await supabase
      .from("profiles")
      .select("department_id")
      .eq("id", user.id)
      .single();

    if (!profile?.department_id) {
      return { success: false, message: "বিভাগ পাওয়া যায়নি" };
    }

    const { error } = await supabase
      .from("departments")
      .update({
        ...data,
        updated_at: new Date().toISOString(),
      })
      .eq("id", profile.department_id);

    if (error) throw error;

    return { success: true, message: "বিভাগ প্রোফাইল আপডেট সফল" };
  } catch (error) {
    console.error("Error updating department profile:", error);
    return { success: false, message: "আপডেট ব্যর্থ" };
  }
}

export async function updateMyProfile(data: {
  full_name?: string;
  phone?: string;
  designation?: string;
}) {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    },
  );

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return { success: false, message: "অনুমতি নেই" };

    const { error } = await supabase
      .from("profiles")
      .update({
        ...data,
        updated_at: new Date().toISOString(),
      })
      .eq("id", user.id);

    if (error) throw error;

    return { success: true, message: "প্রোফাইল আপডেট সফল" };
  } catch (error) {
    console.error("Error updating profile:", error);
    return { success: false, message: "আপডেট ব্যর্থ" };
  }
}
