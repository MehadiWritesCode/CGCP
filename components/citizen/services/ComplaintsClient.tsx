"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Topbar } from "@/components/citizen/Topbar";
import { FilePlus, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { ComplaintForm } from "./ComplaintForm";
import { ComplaintsList } from "./ComplaintsList";
import type { Department, Complaint, Report } from "./types";
import type { ComplaintFormData } from "./ComplaintForm";

export function ComplaintsClient() {
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [userName, setUserName] = useState("");

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        window.location.href = "/login";
        return;
      }

      const [profileRes, deptRes, complaintRes, reportRes] = await Promise.all([
        supabase
          .from("profiles")
          .select("full_name")
          .eq("id", user.id)
          .single(),
        supabase
          .from("departments")
          .select("id, name, type")
          .eq("is_active", true)
          .order("name"),
        supabase
          .from("complaints")
          .select("*")
          .eq("citizen_id", user.id)
          .order("created_at", { ascending: false }),
        supabase
          .from("reports")
          .select("id, title")
          .eq("citizen_id", user.id)
          .order("created_at", { ascending: false })
          .limit(20),
      ]);

      setUserName(profileRes.data?.full_name ?? "");
      setDepartments(deptRes.data ?? []);
      setComplaints(complaintRes.data ?? []);
      setReports(reportRes.data ?? []);
      setPageLoading(false);
    }
    load();
  }, []);

  async function handleSubmit(data: ComplaintFormData) {
    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("complaints").insert({
      citizen_id: user.id,
      subject: data.subject,
      body: data.body,
      against_dept_id: data.against_dept_id || null,
      report_id: data.report_id || null,
    });

    if (error) {
      toast.error("অভিযোগ জমা ব্যর্থ হয়েছে", { description: error.message });
      setLoading(false);
      return;
    }

    toast.success("অভিযোগ সফলভাবে জমা হয়েছে!");
    setShowForm(false);

    const { data: updated } = await supabase
      .from("complaints")
      .select("*")
      .eq("citizen_id", user.id)
      .order("created_at", { ascending: false });
    setComplaints(updated ?? []);
    setLoading(false);
  }

  if (pageLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-50">
        <Loader2 className="w-6 h-6 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div
      className="flex flex-col min-h-screen bg-gray-50"
      style={{ paddingBottom: "calc(56px + 1.25rem)" }}
    >
      <Topbar title="অভিযোগ" userName={userName} />

      <main className="flex-1 py-4 max-w-4xl w-full mx-auto space-y-3 px-4 md:px-6">
        {/* New Complaint Button */}
        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className={`w-full flex items-center justify-between px-4 py-3.5 rounded-2xl transition-all
            ${showForm ? "bg-green-700" : "bg-green-600 hover:bg-green-700"} text-white`}
        >
          <div className="flex items-center gap-2.5">
            <FilePlus className="w-4.5 h-4.5" />
            <span className="font-semibold text-[13px]">নতুন অভিযোগ করুন</span>
          </div>
          {showForm ? (
            <ChevronUp className="w-4 h-4 opacity-80" />
          ) : (
            <ChevronDown className="w-4 h-4 opacity-80" />
          )}
        </button>

        {/* Form */}
        {showForm && (
          <ComplaintForm
            departments={departments}
            reports={reports}
            onSubmit={handleSubmit}
            onCancel={() => setShowForm(false)}
            loading={loading}
          />
        )}

        {/* List */}
        <ComplaintsList
          complaints={complaints}
          departments={departments}
          onNewComplaint={() => setShowForm(true)}
        />
      </main>
    </div>
  );
}
