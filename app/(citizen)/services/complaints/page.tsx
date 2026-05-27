"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { Topbar } from "@/components/layout/citizen/Topbar";
import { FilePlus, Loader2, ChevronDown, ChevronUp } from "lucide-react";

interface Department {
  id: string;
  name: string;
  type: string;
}

interface Complaint {
  id: string;
  subject: string;
  body: string;
  status: string;
  created_at: string;
  against_dept_id: string | null;
}

interface Report {
  id: string;
  title: string;
}

const statusConfig: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  submitted: { label: "জমা হয়েছে", color: "text-blue-700", bg: "bg-blue-100" },
  under_review: {
    label: "পর্যালোচনাধীন",
    color: "text-yellow-700",
    bg: "bg-yellow-100",
  },
  resolved: {
    label: "সমাধান হয়েছে",
    color: "text-green-700",
    bg: "bg-green-100",
  },
  rejected: { label: "প্রত্যাখ্যাত", color: "text-red-700", bg: "bg-red-100" },
};

const schema = z.object({
  subject: z
    .string()
    .min(5, "বিষয় কমপক্ষে ৫ অক্ষরের হতে হবে")
    .max(200, "বিষয় ২০০ অক্ষরের বেশি হবে না"),
  body: z.string().min(30, "বিবরণ কমপক্ষে ৩০ অক্ষরের হতে হবে"),
  against_dept_id: z.string().optional(),
  report_id: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

export default function ComplaintsPage() {
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [userName, setUserName] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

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

  async function onSubmit(data: FormData) {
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
    reset();
    setShowForm(false);

    // Reload complaints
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
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-6 h-6 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen pb-20 md:pb-0">
      <Topbar title="অভিযোগ" userName={userName} />

      <main className="flex-1 px-4 md:px-6 py-6 max-w-2xl w-full mx-auto space-y-5">
        {/* New Complaint Button */}
        <button
          onClick={() => setShowForm(!showForm)}
          className="w-full flex items-center justify-between p-4 bg-green-600 hover:bg-green-700 text-white rounded-xl transition-colors"
        >
          <div className="flex items-center gap-2">
            <FilePlus className="w-5 h-5" />
            <span className="font-medium text-sm">নতুন অভিযোগ করুন</span>
          </div>
          {showForm ? (
            <ChevronUp className="w-4 h-4" />
          ) : (
            <ChevronDown className="w-4 h-4" />
          )}
        </button>

        {/* Complaint Form */}
        {showForm && (
          <Card className="border border-gray-200 shadow-sm">
            <CardHeader className="pb-3">
              <h2 className="font-semibold text-gray-800 text-sm">
                অভিযোগের বিবরণ
              </h2>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                {/* Subject */}
                <div className="space-y-1.5">
                  <Label className="text-sm text-gray-700">
                    বিষয় <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    placeholder="অভিযোগের বিষয় সংক্ষেপে লিখুন"
                    className="h-11"
                    {...register("subject")}
                  />
                  {errors.subject && (
                    <p className="text-xs text-red-500">
                      {errors.subject.message}
                    </p>
                  )}
                </div>

                {/* Department */}
                <div className="space-y-1.5">
                  <Label className="text-sm text-gray-700">
                    কোন বিভাগের বিরুদ্ধে{" "}
                    <span className="text-gray-400">(ঐচ্ছিক)</span>
                  </Label>
                  <select
                    className="w-full h-11 rounded-md border border-gray-200 px-3 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
                    {...register("against_dept_id")}
                  >
                    <option value="">বিভাগ নির্বাচন করুন</option>
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Related Report */}
                {reports.length > 0 && (
                  <div className="space-y-1.5">
                    <Label className="text-sm text-gray-700">
                      সংশ্লিষ্ট রিপোর্ট{" "}
                      <span className="text-gray-400">(ঐচ্ছিক)</span>
                    </Label>
                    <select
                      className="w-full h-11 rounded-md border border-gray-200 px-3 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
                      {...register("report_id")}
                    >
                      <option value="">রিপোর্ট নির্বাচন করুন</option>
                      {reports.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.title}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Body */}
                <div className="space-y-1.5">
                  <Label className="text-sm text-gray-700">
                    বিস্তারিত বিবরণ <span className="text-red-500">*</span>
                  </Label>
                  <textarea
                    placeholder="অভিযোগের বিস্তারিত বিবরণ লিখুন (কমপক্ষে ৩০ অক্ষর)"
                    className="w-full min-h-32 px-3 py-2.5 text-sm rounded-md border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                    {...register("body")}
                  />
                  {errors.body && (
                    <p className="text-xs text-red-500">
                      {errors.body.message}
                    </p>
                  )}
                </div>

                <div className="flex gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 h-11"
                    onClick={() => {
                      setShowForm(false);
                      reset();
                    }}
                  >
                    বাতিল করুন
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 h-11 bg-green-600 hover:bg-green-700 text-white"
                    disabled={loading}
                  >
                    {loading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      "জমা দিন"
                    )}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}

        {/* Complaints List */}
        <div className="bg-white rounded-xl border border-gray-100">
          <div className="px-4 py-3.5 border-b border-gray-100">
            <h2 className="font-semibold text-gray-800 text-sm">
              আমার অভিযোগসমূহ ({complaints.length}টি)
            </h2>
          </div>

          {complaints.length === 0 ? (
            <div className="text-center py-16">
              <p className="text-sm text-gray-400">এখনো কোনো অভিযোগ নেই</p>
              <Button
                variant="outline"
                className="mt-4 text-sm text-green-600 border-green-200"
                onClick={() => setShowForm(true)}
              >
                প্রথম অভিযোগ করুন
              </Button>
            </div>
          ) : (
            <div className="divide-y divide-gray-50">
              {complaints.map((complaint) => {
                const status = statusConfig[complaint.status] ?? {
                  label: complaint.status,
                  color: "text-gray-600",
                  bg: "bg-gray-100",
                };
                const dept = departments.find(
                  (d) => d.id === complaint.against_dept_id,
                );
                return (
                  <div key={complaint.id} className="px-4 py-4 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium text-gray-900 flex-1">
                        {complaint.subject}
                      </p>
                      <span
                        className={`text-xs px-2 py-1 rounded-full font-medium shrink-0 ${status.bg} ${status.color}`}
                      >
                        {status.label}
                      </span>
                    </div>

                    <p className="text-xs text-gray-500 leading-relaxed line-clamp-2">
                      {complaint.body}
                    </p>

                    <div className="flex items-center gap-3 flex-wrap">
                      {dept && (
                        <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                          {dept.name}
                        </span>
                      )}
                      <span className="text-xs text-gray-400">
                        {new Date(complaint.created_at).toLocaleDateString(
                          "bn-BD",
                          {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          },
                        )}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
