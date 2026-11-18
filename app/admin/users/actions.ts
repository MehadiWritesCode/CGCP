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

interface UpdateProfileData {
  role: string;
  updated_at: string;
  department_id?: string | null;
}

export async function getAllUsers(search?: string) {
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
    let query = supabase
      .from("profiles")
      .select(
        `
        id,
        full_name,
        email,
        role,
        phone,
        is_active,
        is_profile_complete,
        created_at,
        department_id,
        division,
        district
      `,
      )
      .order("created_at", { ascending: false });

    if (search) {
      query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%`);
    }

    const { data: users } = await query;

    // Get department names
    const { data: departments } = await supabase
      .from("departments")
      .select("id, name, type");

    const deptMap = new Map(departments?.map((d) => [d.id, d]) || []);

    return users?.map((u) => ({
      ...u,
      department: u.department_id ? deptMap.get(u.department_id) : null,
    }));
  } catch (error) {
    console.error("Error fetching users:", error);
    return null;
  }
}

export async function getUserDetail(userId: string) {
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
    const { data: user } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .single();

    if (!user) return null;

    // Get department
    let department = null;
    if (user.department_id) {
      const { data: dept } = await supabase
        .from("departments")
        .select("id, name, type")
        .eq("id", user.department_id)
        .single();
      department = dept;
    }

    // Get user reports
    const { data: reports } = await supabase
      .from("reports")
      .select("id, title, status, created_at")
      .eq("citizen_id", userId)
      .order("created_at", { ascending: false })
      .limit(5);

    return {
      ...user,
      department,
      reports: reports || [],
    };
  } catch (error) {
    console.error("Error fetching user detail:", error);
    return null;
  }
}

export async function updateUserRole(
  userId: string,
  role: string,
  departmentId?: string,
) {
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
    const updateData: UpdateProfileData = {
      role,
      updated_at: new Date().toISOString(),
    };

    if (departmentId) {
      updateData.department_id = departmentId;
    } else if (role === "citizen") {
      updateData.department_id = null;
    }

    const { error } = await supabase
      .from("profiles")
      .update(updateData)
      .eq("id", userId);

    if (error) throw error;
    return { success: true, message: "ভূমিকা আপডেট সফল" };
  } catch (error) {
    console.error("Error updating role:", error);
    return { success: false, message: "ভূমিকা আপডেট ব্যর্থ" };
  }
}

export async function toggleUserActive(userId: string, isActive: boolean) {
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
    const { error } = await supabase
      .from("profiles")
      .update({ is_active: isActive })
      .eq("id", userId);

    if (error) throw error;
    return {
      success: true,
      message: isActive
        ? "ব্যবহারকারী সক্রিয় করা হয়েছে"
        : "ব্যবহারকারী নিষ্ক্রিয় করা হয়েছে",
    };
  } catch (error) {
    console.error("Error toggling user active:", error);
    return { success: false, message: "আপডেট ব্যর্থ" };
  }
}

export async function getAllDepartmentsForSelect() {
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
    const { data } = await supabase
      .from("departments")
      .select("id, name, type")
      .eq("is_active", true)
      .order("name");

    return data || [];
  } catch (error) {
    return [];
  }
}
