"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ComplaintFormData } from "@/components/citizen/services/ComplaintForm";

export async function createComplaintAction(data: ComplaintFormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { success: false, message: "লগইন করুন" };
  }

  const { error } = await supabase.from("complaints").insert({
    citizen_id: user.id,
    subject: data.subject,
    body: data.body,
    against_dept_id: data.against_dept_id || null,
    report_id: data.report_id || null,
  });

  if (error) {
    return { success: false, message: error.message };
  }

  revalidatePath("(citizen)/services/complaints");
  return { success: true };
}
