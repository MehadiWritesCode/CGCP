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

import { createClient } from "@/lib/supabase/server";
import { Database } from "@/types/database.types";

// Database Enum Types
type DepartmentType = Database["public"]["Enums"]["department_type"];
type UserRole = Database["public"]["Enums"]["user_role"];

// Database Row Types
type DepartmentRow = Database["public"]["Tables"]["departments"]["Row"];
type ProfileRow = Database["public"]["Tables"]["profiles"]["Row"];

// Staff / Citizen এর common shape
type StaffMember = Pick<ProfileRow, "id" | "full_name" | "email" | "role">;

// DepartmentDetail = DB Row + extra computed fields
export type DepartmentDetail = DepartmentRow & {
  staff_count: number;
  staff: StaffMember[];
};

export type AvailableCitizen = StaffMember;

type UpdateDepartmentData =
  Database["public"]["Tables"]["departments"]["Update"];

interface ApiResponse {
  success: boolean;
  message: string;
}

// ─────────────────────────────────────────────
// Get all departments
// ─────────────────────────────────────────────
export async function getAllDepartments() {
  const supabase = await createClient();

  try {
    const { data: departments } = await supabase
      .from("departments")
      .select("*")
      .order("created_at", { ascending: false });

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

// ─────────────────────────────────────────────
// Get department detail with staff
// ─────────────────────────────────────────────
export async function getDepartmentDetail(
  deptId: string,
): Promise<DepartmentDetail | null> {
  const supabase = await createClient();

  try {
    const { data: department } = await supabase
      .from("departments")
      .select("*")
      .eq("id", deptId)
      .single();

    if (!department) return null;

    const { data: staff } = await supabase
      .from("profiles")
      .select("id, full_name, email, role")
      .eq("department_id", deptId)
      .order("full_name");

    return {
      ...department,
      staff_count: staff?.length || 0,
      staff: (staff as StaffMember[]) || [],
    };
  } catch (error) {
    console.error("Error fetching department detail:", error);
    return null;
  }
}

// ─────────────────────────────────────────────
// Create department
// ─────────────────────────────────────────────
export async function createDepartment(
  name: string,
  type: DepartmentType,
  division?: string,
  district?: string,
  address?: string,
  head_name?: string,
  head_email?: string,
  head_phone?: string,
): Promise<ApiResponse> {
  const supabase = await createClient();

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

// ─────────────────────────────────────────────
// Update department
// ─────────────────────────────────────────────
export async function updateDepartment(
  deptId: string,
  data: UpdateDepartmentData,
): Promise<ApiResponse> {
  const supabase = await createClient();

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

// ─────────────────────────────────────────────
// Delete department
// ─────────────────────────────────────────────
export async function deleteDepartment(deptId: string): Promise<ApiResponse> {
  const supabase = await createClient();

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

// ─────────────────────────────────────────────
// Assign user to department
// ─────────────────────────────────────────────
export async function assignUserToDepartment(
  userId: string,
  deptId: string,
  role: UserRole,
): Promise<ApiResponse> {
  const supabase = await createClient();

  try {
    const { error } = await supabase
      .from("profiles")
      .update({ department_id: deptId, role })
      .eq("id", userId);

    if (error) throw error;
    return { success: true, message: "ব্যবহারকারী বরাদ্দ সফল" };
  } catch (error) {
    console.error("Error assigning user:", error);
    return { success: false, message: "ব্যবহারকারী বরাদ্দ ব্যর্থ" };
  }
}

// ─────────────────────────────────────────────
// Remove user from department
// ─────────────────────────────────────────────
export async function removeUserFromDepartment(
  userId: string,
): Promise<ApiResponse> {
  const supabase = await createClient();

  try {
    const { error } = await supabase
      .from("profiles")
      .update({ department_id: null, role: "citizen" satisfies UserRole })
      .eq("id", userId);

    if (error) throw error;
    return { success: true, message: "ব্যবহারকারী অপসারণ সফল" };
  } catch (error) {
    console.error("Error removing user:", error);
    return { success: false, message: "ব্যবহারকারী অপসারণ ব্যর্থ" };
  }
}

// ─────────────────────────────────────────────
// Bulk assign users to department
// ─────────────────────────────────────────────
export async function bulkAssignUsersToDepartment(
  userIds: string[],
  deptId: string,
  role: UserRole,
): Promise<ApiResponse> {
  const supabase = await createClient();

  try {
    const { error } = await supabase
      .from("profiles")
      .update({ department_id: deptId, role })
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

// ─────────────────────────────────────────────
// Get citizens available for assignment
// ─────────────────────────────────────────────
export async function getAvailableCitizens(): Promise<AvailableCitizen[]> {
  const supabase = await createClient();

  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, role")
      .eq("role", "citizen")
      .order("full_name");

    if (error) throw error;
    return data || [];
  } catch (error) {
    console.error("Error fetching available citizens:", error);
    return [];
  }
}
