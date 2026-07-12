"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

type ComplaintStatus = Database["public"]["Enums"]["complaint_status"];

export async function updateComplaintStatusAction(
  complaintId: string,
  status: ComplaintStatus,
  reviewNote?: string,
) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, message: "লগইন করুন" };
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return { success: false, message: "অনুমতি নেই" };
  }

  const { error } = await supabase
    .from("complaints")
    .update({
      status,
      review_note: reviewNote || null,
      reviewed_by: user.id,
      reviewed_at: new Date().toISOString(),
    })
    .eq("id", complaintId);

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath("/admin/complaints");
  revalidatePath("/admin/dashboard");
  return { success: true };
}
