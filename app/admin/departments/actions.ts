"use server";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { Database } from "@/types/database.types";

type DepartmentType = Database["public"]["Enums"]["department_type"];

interface DepartmentDetail {
  id: string;
  name: string;
  type: DepartmentType;
  address: string | null;
  division: string | null;
  district: string | null;
  head_name: string | null;
  head_email: string | null;
  head_phone: string | null;
  staff_count: number;
  staff: Array<{
    id: string;
    full_name: string;
    email: string;
    role: string;
  }>;
}

// Get all departments
export async function getAllDepartments() {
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
    const { data: departments } = await supabase
      .from("departments")
      .select("*")
      .order("created_at", { ascending: false });

    // Get staff count for each department
    const { data: staffCounts } = await supabase
      .from("profiles")
      .select("department_id");

    const deptMap = new Map<string, number>();
    staffCounts?.forEach((s) => {
      if (s.department_id) {
        deptMap.set(s.department_id, (deptMap.get(s.department_id) || 0) + 1);
      }
    });

    return departments?.map((d) => ({
      ...d,
      staff_count: deptMap.get(d.id) || 0,
    }));
  } catch (error) {
    console.error("Error fetching departments:", error);
    return null;
  }
}

// Get department detail with staff
export async function getDepartmentDetail(
  deptId: string,
): Promise<DepartmentDetail | null> {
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
    // Get department
    const { data: department } = await supabase
      .from("departments")
      .select("*")
      .eq("id", deptId)
      .single();

    if (!department) return null;

    // Get staff
    const { data: staff } = await supabase
      .from("profiles")
      .select("id, full_name, email, role")
      .eq("department_id", deptId)
      .order("full_name");

    return {
      ...department,
      staff_count: staff?.length || 0,
      staff: staff || [],
    };
  } catch (error) {
    console.error("Error fetching department detail:", error);
    return null;
  }
}

// Create department
export async function createDepartment(
  name: string,
  type: DepartmentType,
  division?: string,
  district?: string,
  address?: string,
  head_name?: string,
  head_email?: string,
  head_phone?: string,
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
    const { error } = await supabase.from("departments").insert({
      name,
      type,
      division: division || null,
      district: district || null,
      address: address || null,
      head_name: head_name || null,
      head_email: head_email || null,
      head_phone: head_phone || null,
      is_active: true,
    });

    if (error) throw error;
    return { success: true, message: "বিভাগ তৈরি সফল" };
  } catch (error) {
    console.error("Error creating department:", error);
    return { success: false, message: "বিভাগ তৈরি ব্যর্থ" };
  }
}

// Update department
export async function updateDepartment(
  deptId: string,
  data: {
    name?: string;
    address?: string;
    division?: string;
    district?: string;
    head_name?: string;
    head_email?: string;
    head_phone?: string;
    is_active?: boolean;
  },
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
    const { error } = await supabase
      .from("departments")
      .update({
        ...data,
        updated_at: new Date().toISOString(),
      })
      .eq("id", deptId);

    if (error) throw error;
    return { success: true, message: "বিভাগ আপডেট সফল" };
  } catch (error) {
    console.error("Error updating department:", error);
    return { success: false, message: "বিভাগ আপডেট ব্যর্থ" };
  }
}

// Delete department
export async function deleteDepartment(deptId: string) {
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
      .from("departments")
      .delete()
      .eq("id", deptId);

    if (error) throw error;
    return { success: true, message: "বিভাগ মুছে ফেলা সফল" };
  } catch (error) {
    console.error("Error deleting department:", error);
    return { success: false, message: "বিভাগ মুছে ফেলা ব্যর্থ" };
  }
}

// Assign user to department
export async function assignUserToDepartment(
  userId: string,
  deptId: string,
  role: string,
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
    const { error } = await supabase
      .from("profiles")
      .update({
        department_id: deptId,
        role: role as any,
      })
      .eq("id", userId);

    if (error) throw error;
    return { success: true, message: "ব্যবহারকারী বরাদ্দ সফল" };
  } catch (error) {
    console.error("Error assigning user:", error);
    return { success: false, message: "ব্যবহারকারী বরাদ্দ ব্যর্থ" };
  }
}

// Remove user from department
export async function removeUserFromDepartment(userId: string) {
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
      .update({
        department_id: null,
        role: "citizen",
      })
      .eq("id", userId);

    if (error) throw error;
    return { success: true, message: "ব্যবহারকারী অপসারণ সফল" };
  } catch (error) {
    console.error("Error removing user:", error);
    return { success: false, message: "ব্যবহারকারী অপসারণ ব্যর্থ" };
  }
}

// Bulk assign users to department
export async function bulkAssignUsersToDepartment(
  userIds: string[],
  deptId: string,
  role: string,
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
    const { error } = await supabase
      .from("profiles")
      .update({
        department_id: deptId,
        role: role as any,
      })
      .in("id", userIds);

    if (error) throw error;
    return {
      success: true,
      message: `${userIds.length}টি ব্যবহারকারী বরাদ্দ সফল`,
    };
  } catch (error) {
    console.error("Error bulk assigning users:", error);
    return { success: false, message: "বাল্ক বরাদ্দ ব্যর্থ" };
  }
}
