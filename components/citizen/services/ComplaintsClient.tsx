"use client";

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

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { FilePlus, ChevronDown, ChevronUp } from "lucide-react";
import { ComplaintForm } from "./ComplaintForm";
import { ComplaintsList } from "./ComplaintsList";
import { useT } from "@/lib/i18n/client";
import { createComplaintAction } from "@/app/(citizen)/services/complaints/actions";
import type { Department, Complaint, Report } from "./types";
import type { ComplaintFormData } from "./ComplaintForm";

interface ComplaintsClientProps {
  departments: Department[];
  initialComplaints: Complaint[];
  reports: Report[];
}

export function ComplaintsClient({
  departments,
  initialComplaints,
  reports,
}: ComplaintsClientProps) {
  const t = useT();
  const [showForm, setShowForm] = useState(false);
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(data: ComplaintFormData) {
    startTransition(async () => {
      const result = await createComplaintAction(data);

      if (!result.success) {
        toast.error(t("cs.failed"), {
          description: result.message,
        });
        return;
      }

      toast.success(t("cs.success"));
      setShowForm(false);
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowForm(!showForm)}
        className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all
          ${showForm ? "bg-green-700" : "bg-green-600 hover:bg-green-700"} text-white`}
      >
        <div className="flex items-center gap-2.5">
          <FilePlus className="w-4.5 h-4.5" />
          <span className="font-semibold text-[13px]">
            {t("cs.new")}
          </span>
        </div>
        {showForm ? (
          <ChevronUp className="w-4 h-4 opacity-80" />
        ) : (
          <ChevronDown className="w-4 h-4 opacity-80" />
        )}
      </button>

      {showForm && (
        <ComplaintForm
          departments={departments}
          reports={reports}
          onSubmit={handleSubmit}
          onCancel={() => setShowForm(false)}
          loading={isPending}
        />
      )}

      <ComplaintsList
        complaints={initialComplaints}
        departments={departments}
        onNewComplaint={() => setShowForm(true)}
      />
    </>
  );
}
