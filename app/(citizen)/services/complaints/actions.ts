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

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import type { ComplaintFormData } from "@/components/citizen/services/ComplaintForm";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { getT } from "@/lib/i18n/server";

export async function createComplaintAction(data: ComplaintFormData) {
  const supabase = await createClient();
  const user = await getCurrentUser();

  if (!user) {
    return { success: false, message: (await getT())("server.loginPlease") };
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
