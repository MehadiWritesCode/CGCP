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
import { CitizenTopbar } from "@/components/citizen/CitizenTopbar";
import { ComplaintsClient } from "@/components/citizen/services/ComplaintsClient";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";
import { getT } from "@/lib/i18n/server";

export default async function ComplaintsPage() {
  const t = await getT();
  const supabase = await createClient();
  const user = await getCurrentUser();

  if (!user) redirect("/login");

  const [deptRes, complaintRes, reportRes] = await Promise.all([
    supabase
      .from("departments")
      .select("id, name, type")
      .eq("is_active", true)
      .order("name"),
    supabase
      .from("complaints")
      .select("id, subject, body, status, created_at, against_dept_id")
      .eq("citizen_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("reports")
      .select("id, title")
      .eq("citizen_id", user.id)
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  return (
    <div
      className="flex flex-col min-h-screen bg-gray-50"
      style={{ paddingBottom: "calc(56px + 1.25rem)" }}
    >
      <CitizenTopbar title={t("cnav.complaints")} />

      <main className="flex-1 py-4 max-w-4xl w-full mx-auto space-y-3 px-4 md:px-6">
        <ComplaintsClient
          departments={deptRes.data ?? []}
          initialComplaints={complaintRes.data ?? []}
          reports={reportRes.data ?? []}
        />
      </main>
    </div>
  );
}
