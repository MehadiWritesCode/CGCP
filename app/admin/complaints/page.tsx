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

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ComplaintsAdminClient } from "@/components/admin/complaints/ComplaintsAdminClient";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";

export default async function AdminComplaintsPage() {
  const supabase = await createClient();
  const user = await getCurrentUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-semibold text-gray-900">
          অ্যাডমিন অ্যাক্সেস প্রয়োজন
        </h3>
        <p className="text-gray-600 mt-2">আপনার অনুমতি নেই এই পৃষ্ঠায়।</p>
      </div>
    );
  }

  const [{ data: complaints }, { data: departments }] = await Promise.all([
    supabase
      .from("complaints")
      .select(
        `
        id, subject, body, status, created_at, review_note, reviewed_at,
        against_dept_id, report_id,
        citizen:profiles!complaints_citizen_id_fkey(full_name, email, phone)
      `,
      )
      .order("created_at", { ascending: false }),
    supabase.from("departments").select("id, name, type").order("name"),
  ]);

  return (
    <ComplaintsAdminClient
      initialComplaints={complaints ?? []}
      departments={departments ?? []}
    />
  );
}
