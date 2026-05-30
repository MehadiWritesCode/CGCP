"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { Topbar } from "@/components/citizen/Topbar";
import {
  FilePlus,
  Loader2,
  ChevronDown,
  ChevronUp,
  AlertTriangle,
} from "lucide-react";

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

function Field({
  label,
  required,
  optional,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  optional?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-[13px] font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
        {optional && (
          <span className="text-gray-400 font-normal ml-1">(ঐচ্ছিক)</span>
        )}
      </Label>
      {children}
      {error && (
        <p className="text-[12px] text-red-500 flex items-center gap-1">
          <AlertTriangle className="w-3 h-3 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

function SelectField({
  placeholder,
  error,
  disabled,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  placeholder: string;
  error?: boolean;
}) {
  return (
    <div className="relative">
      <select
        disabled={disabled}
        className={`w-full h-11 rounded-xl border px-3 pr-9 text-sm bg-white appearance-none transition-all outline-none
          focus:ring-2 focus:ring-green-500 focus:border-transparent
          disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed
          ${error ? "border-red-300 bg-red-50" : "border-gray-200 text-gray-800"}
        `}
        {...props}
      >
        <option value="">{placeholder}</option>
        {children}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
    </div>
  );
}

export default function ComplaintsPage() {
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [userName, setUserName] = useState("");
  const [userId, setUserId] = useState("");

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
      setUserId(user.id);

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

  const onInvalid = () => {
    const first = Object.values(errors)[0];
    if (first?.message)
      toast.error("ফর্ম পূরণ সম্পন্ন করুন", {
        description: first.message as string,
      });
  };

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
          <div className="bg-white md:rounded-2xl md:border md:border-gray-100 md:shadow-sm -mx-4 md:mx-0 overflow-hidden">
            <div className="px-4 pt-4 pb-3 border-b border-gray-50">
              <span className="text-[13px] font-semibold text-gray-800">
                অভিযোগের বিবরণ
              </span>
            </div>
            <div className="px-4 py-4">
              <form
                onSubmit={handleSubmit(onSubmit, onInvalid)}
                noValidate
                className="space-y-3"
              >
                <Field label="বিষয়" required error={errors.subject?.message}>
                  <Input
                    placeholder="অভিযোগের বিষয় সংক্ষেপে লিখুন"
                    className={`h-11 rounded-xl border transition-all focus-visible:ring-green-500
                      ${errors.subject ? "border-red-300 bg-red-50" : "border-gray-200"}`}
                    {...register("subject")}
                  />
                </Field>

                <Field label="কোন বিভাগের বিরুদ্ধে" optional>
                  <SelectField
                    placeholder="বিভাগ নির্বাচন করুন"
                    {...register("against_dept_id")}
                  >
                    {departments.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </SelectField>
                </Field>

                {reports.length > 0 && (
                  <Field label="সংশ্লিষ্ট রিপোর্ট" optional>
                    <SelectField
                      placeholder="রিপোর্ট নির্বাচন করুন"
                      {...register("report_id")}
                    >
                      {reports.map((r) => (
                        <option key={r.id} value={r.id}>
                          {r.title}
                        </option>
                      ))}
                    </SelectField>
                  </Field>
                )}

                <Field
                  label="বিস্তারিত বিবরণ"
                  required
                  error={errors.body?.message}
                >
                  <textarea
                    placeholder="অভিযোগের বিস্তারিত বিবরণ লিখুন (কমপক্ষে ৩০ অক্ষর)"
                    className={`w-full min-h-32 px-3 py-2.5 text-sm rounded-xl border transition-all resize-none
                      focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent
                      ${errors.body ? "border-red-300 bg-red-50" : "border-gray-200"}`}
                    {...register("body")}
                  />
                </Field>

                <div className="flex gap-3 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    className="flex-1 h-11 rounded-xl"
                    onClick={() => {
                      setShowForm(false);
                      reset();
                    }}
                  >
                    বাতিল
                  </Button>
                  <Button
                    type="submit"
                    className="flex-1 h-11 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold"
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
            </div>
          </div>
        )}

        {/* Complaints List */}
        <div className="bg-white md:rounded-2xl md:border md:border-gray-100 md:shadow-sm -mx-4 md:mx-0 overflow-hidden">
          <div className="px-4 pt-4 pb-3 border-b border-gray-50 flex items-center justify-between">
            <span className="text-[13px] font-semibold text-gray-800">
              আমার অভিযোগসমূহ
            </span>
            <span className="text-[12px] text-gray-400">
              {complaints.length}টি
            </span>
          </div>

          {complaints.length === 0 ? (
            <div className="text-center py-16 px-4">
              <div className="w-12 h-12 rounded-2xl bg-gray-100 flex items-center justify-center mx-auto mb-3">
                <FilePlus className="w-5 h-5 text-gray-400" />
              </div>
              <p className="text-[13px] text-gray-500 mb-4">
                এখনো কোনো অভিযোগ নেই
              </p>
              <button
                type="button"
                onClick={() => setShowForm(true)}
                className="text-[13px] text-green-600 font-semibold border border-green-200 rounded-xl px-4 py-2 hover:bg-green-50 transition-colors"
              >
                প্রথম অভিযোগ করুন
              </button>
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
                      <p className="text-[13px] font-semibold text-gray-900 flex-1 leading-snug">
                        {complaint.subject}
                      </p>
                      <span
                        className={`text-[11px] px-2.5 py-1 rounded-full font-semibold shrink-0 ${status.bg} ${status.color}`}
                      >
                        {status.label}
                      </span>
                    </div>

                    <p className="text-[12px] text-gray-500 leading-relaxed line-clamp-2">
                      {complaint.body}
                    </p>

                    <div className="flex items-center gap-2 flex-wrap">
                      {dept && (
                        <span className="text-[11px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full font-medium">
                          {dept.name}
                        </span>
                      )}
                      <span className="text-[11px] text-gray-400">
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
