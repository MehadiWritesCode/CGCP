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
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Search, MessageSquareWarning } from "lucide-react";
import { format } from "date-fns";
import { bn } from "date-fns/locale";

import type { Database } from "@/types/database.types";
import { updateComplaintStatusAction } from "@/app/admin/complaints/actions";

type ComplaintStatus = Database["public"]["Enums"]["complaint_status"];

const statusColors: Record<ComplaintStatus, string> = {
  submitted: "bg-gray-100 text-gray-800",
  under_review: "bg-yellow-100 text-yellow-800",
  resolved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

const statusLabels: Record<ComplaintStatus, string> = {
  submitted: "জমা হয়েছে",
  under_review: "পর্যালোচনাধীন",
  resolved: "সমাধান হয়েছে",
  rejected: "প্রত্যাখ্যাত",
};

interface Citizen {
  full_name: string;
  email: string;
  phone: string | null;
}

interface Complaint {
  id: string;
  subject: string;
  body: string;
  status: ComplaintStatus;
  created_at: string;
  review_note: string | null;
  reviewed_at: string | null;
  against_dept_id: string | null;
  report_id: string | null;
  citizen: Citizen | null;
}

interface Department {
  id: string;
  name: string;
  type: string;
}

interface Props {
  initialComplaints: Complaint[];
  departments: Department[];
}

export function ComplaintsAdminClient({
  initialComplaints,
  departments,
}: Props) {
  const [statusFilter, setStatusFilter] = useState<"all" | ComplaintStatus>(
    "all",
  );
  const [search, setSearch] = useState("");
  const [isPending, startTransition] = useTransition();
  const [activeId, setActiveId] = useState<string | null>(null);

  const deptMap = new Map(departments.map((d) => [d.id, d.name]));

  const filtered = initialComplaints.filter((c) => {
    if (statusFilter !== "all" && c.status !== statusFilter) return false;
    if (
      search &&
      !c.subject.toLowerCase().includes(search.toLowerCase()) &&
      !c.body.toLowerCase().includes(search.toLowerCase())
    )
      return false;
    return true;
  });

  const counts: Record<string, number> = {};
  initialComplaints.forEach((c) => {
    counts[c.status] = (counts[c.status] || 0) + 1;
  });

  function handleStatusChange(id: string, status: ComplaintStatus) {
    setActiveId(id);
    startTransition(async () => {
      const result = await updateComplaintStatusAction(id, status);
      if (!result.success) {
        toast.error("আপডেট ব্যর্থ হয়েছে", { description: result.message });
      } else {
        toast.success("অভিযোগের স্থিতি আপডেট হয়েছে");
      }
      setActiveId(null);
    });
  }

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">অভিযোগ ব্যবস্থাপনা</h1>
        <p className="text-gray-600 mt-2">
          মোট {initialComplaints.length}টি অভিযোগ
        </p>
      </div>

      {/* Status filter chips */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setStatusFilter("all")}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            statusFilter === "all"
              ? "bg-green-600 text-white"
              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
          }`}
        >
          সব ({initialComplaints.length})
        </button>
        {(Object.keys(statusLabels) as ComplaintStatus[]).map((key) => (
          <button
            key={key}
            onClick={() => setStatusFilter(statusFilter === key ? "all" : key)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              statusFilter === key
                ? "bg-green-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            {statusLabels[key]} ({counts[key] || 0})
          </button>
        ))}
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="অভিযোগ খুঁজুন..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
        />
      </div>

      {/* List */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
            <MessageSquareWarning className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-600">কোনো অভিযোগ পাওয়া যায়নি</p>
          </div>
        ) : (
          filtered.map((c) => (
            <Card key={c.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900">{c.subject}</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      {c.citizen?.full_name ?? "Unknown"}
                      {c.against_dept_id &&
                        ` • বিরুদ্ধে: ${deptMap.get(c.against_dept_id) ?? "Unknown"}`}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      {format(new Date(c.created_at), "dd MMM yyyy, HH:mm", {
                        locale: bn,
                      })}
                    </p>
                  </div>
                  <Badge className={statusColors[c.status]}>
                    {statusLabels[c.status]}
                  </Badge>
                </div>

                <p className="text-sm text-gray-700 leading-relaxed">
                  {c.body}
                </p>

                {c.review_note && (
                  <div className="bg-gray-50 rounded-lg p-3 text-xs text-gray-600">
                    <span className="font-medium">পর্যালোচনা নোট: </span>
                    {c.review_note}
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex gap-2 pt-2 border-t border-gray-100">
                  {c.status !== "under_review" && c.status !== "resolved" && (
                    <Button
                      size="sm"
                      variant="outline"
                      disabled={isPending && activeId === c.id}
                      onClick={() => handleStatusChange(c.id, "under_review")}
                    >
                      পর্যালোচনা শুরু করুন
                    </Button>
                  )}
                  {c.status !== "resolved" && (
                    <Button
                      size="sm"
                      className="bg-green-600 hover:bg-green-700"
                      disabled={isPending && activeId === c.id}
                      onClick={() => handleStatusChange(c.id, "resolved")}
                    >
                      সমাধান হয়েছে চিহ্নিত করুন
                    </Button>
                  )}
                  {c.status !== "rejected" && (
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={isPending && activeId === c.id}
                      onClick={() => handleStatusChange(c.id, "rejected")}
                    >
                      প্রত্যাখ্যান করুন
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
