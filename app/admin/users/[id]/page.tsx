"use client";

import { useState, useEffect } from "react";
import {
  getUserDetail,
  updateUserRole,
  toggleUserActive,
  getAllDepartmentsForSelect,
} from "../actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  User,
  ChevronLeft,
  Phone,
  Mail,
  MapPin,
  FileText,
  Building2,
  Shield,
  ToggleLeft,
  ToggleRight,
  Save,
} from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { bn } from "date-fns/locale";

interface UserDetail {
  id: string;
  full_name: string;
  email: string;
  role: string;
  phone: string | null;
  is_active: boolean;
  is_profile_complete: boolean;
  created_at: string;
  department_id: string | null;
  division: string | null;
  district: string | null;
  department: { id: string; name: string; type: string } | null;
  reports: Array<{
    id: string;
    title: string;
    status: string;
    created_at: string;
  }>;
}

interface Department {
  id: string;
  name: string;
  type: string;
}

const roleColors: Record<string, string> = {
  citizen: "bg-gray-100 text-gray-800",
  police: "bg-blue-100 text-blue-800",
  urban_local: "bg-green-100 text-green-800",
  fire_service: "bg-red-100 text-red-800",
  health: "bg-purple-100 text-purple-800",
  education: "bg-yellow-100 text-yellow-800",
  admin: "bg-orange-100 text-orange-800",
};

const roleLabels: Record<string, string> = {
  citizen: "নাগরিক",
  police: "পুলিশ",
  urban_local: "নগর স্থানীয়",
  fire_service: "অগ্নি সেবা",
  health: "স্বাস্থ্য",
  education: "শিক্ষা",
  admin: "অ্যাডমিন",
};

const statusColors: Record<string, string> = {
  pending: "bg-gray-100 text-gray-800",
  assigned: "bg-blue-100 text-blue-800",
  in_progress: "bg-yellow-100 text-yellow-800",
  resolved: "bg-green-100 text-green-800",
  ai_rejected: "bg-red-100 text-red-800",
};

const statusLabels: Record<string, string> = {
  pending: "অপেক্ষায়",
  assigned: "নির্ধারিত",
  in_progress: "চলমান",
  resolved: "সমাধান হয়েছে",
  ai_rejected: "বাতিল",
};

export default function UserDetailPage({ params }: { params: { id: string } }) {
  const [user, setUser] = useState<UserDetail | null>(null);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [selectedRole, setSelectedRole] = useState("");
  const [selectedDept, setSelectedDept] = useState("");
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const isDepartmentRole = (role: string) =>
    ["police", "urban_local", "fire_service", "health", "education"].includes(
      role,
    );

  useEffect(() => {
    loadData();
  }, [params.id]);

  async function loadData() {
    setLoading(true);
    const [userData, deptData] = await Promise.all([
      getUserDetail(params.id),
      getAllDepartmentsForSelect(),
    ]);
    setUser(userData);
    setDepartments(deptData);
    if (userData) {
      setSelectedRole(userData.role);
      setSelectedDept(userData.department_id || "");
    }
    setLoading(false);
  }

  async function handleSaveRole() {
    setSaving(true);
    const result = await updateUserRole(
      params.id,
      selectedRole,
      isDepartmentRole(selectedRole) ? selectedDept || undefined : undefined,
    );
    setSaving(false);
    if (result.success) {
      setMessage({ type: "success", text: result.message });
      loadData();
    } else {
      setMessage({ type: "error", text: result.message });
    }
    setTimeout(() => setMessage(null), 3000);
  }

  async function handleToggleActive() {
    if (!user) return;
    setToggling(true);
    const result = await toggleUserActive(params.id, !user.is_active);
    setToggling(false);
    if (result.success) {
      setMessage({ type: "success", text: result.message });
      loadData();
    } else {
      setMessage({ type: "error", text: result.message });
    }
    setTimeout(() => setMessage(null), 3000);
  }

  // Filter departments by selected role
  const filteredDepts = departments.filter((d) => d.type === selectedRole);

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
        <p className="text-gray-600 mt-4">লোড হচ্ছে...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-12">
        <User className="w-12 h-12 mx-auto text-gray-400 mb-4" />
        <p className="text-gray-600">ব্যবহারকারী পাওয়া যায়নি</p>
        <Link
          href="/admin/users"
          className="text-green-600 hover:underline mt-2 block"
        >
          ← ব্যবহারকারী তালিকায় ফিরুন
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link href="/admin/users" className="p-2 hover:bg-gray-100 rounded-lg">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div className="flex items-center gap-3 flex-1">
          <div
            className={`w-12 h-12 rounded-full flex items-center justify-center ${
              user.is_active ? "bg-green-100" : "bg-gray-100"
            }`}
          >
            <span
              className={`font-bold text-lg ${
                user.is_active ? "text-green-700" : "text-gray-500"
              }`}
            >
              {user.full_name?.charAt(0) || "U"}
            </span>
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {user.full_name}
            </h1>
            <div className="flex items-center gap-2 mt-1">
              <Badge className={roleColors[user.role]}>
                {roleLabels[user.role]}
              </Badge>
              {!user.is_active && (
                <Badge className="bg-red-100 text-red-800">নিষ্ক্রিয়</Badge>
              )}
            </div>
          </div>
        </div>

        {/* Toggle Active */}
        <button
          onClick={handleToggleActive}
          disabled={toggling}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors text-sm font-medium ${
            user.is_active
              ? "bg-red-50 text-red-600 hover:bg-red-100"
              : "bg-green-50 text-green-600 hover:bg-green-100"
          }`}
        >
          {toggling ? (
            <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
          ) : user.is_active ? (
            <>
              <ToggleRight className="w-4 h-4" />
              নিষ্ক্রিয় করুন
            </>
          ) : (
            <>
              <ToggleLeft className="w-4 h-4" />
              সক্রিয় করুন
            </>
          )}
        </button>
      </div>

      {/* Message */}
      {message && (
        <div
          className={`p-4 rounded-lg ${
            message.type === "success"
              ? "bg-green-50 text-green-800 border border-green-200"
              : "bg-red-50 text-red-800 border border-red-200"
          }`}
        >
          {message.text}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: User Info + Role Management */}
        <div className="space-y-6">
          {/* Basic Info */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5" />
                ব্যক্তিগত তথ্য
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-gray-700">
                <Mail className="w-4 h-4 text-gray-400" />
                <span className="truncate">{user.email}</span>
              </div>
              {user.phone && (
                <div className="flex items-center gap-2 text-gray-700">
                  <Phone className="w-4 h-4 text-gray-400" />
                  <a
                    href={`tel:${user.phone}`}
                    className="text-green-600 hover:text-green-700"
                  >
                    {user.phone}
                  </a>
                </div>
              )}
              {(user.division || user.district) && (
                <div className="flex items-center gap-2 text-gray-700">
                  <MapPin className="w-4 h-4 text-gray-400" />
                  <span>
                    {user.district}, {user.division}
                  </span>
                </div>
              )}
              {user.department && (
                <div className="flex items-center gap-2 text-gray-700">
                  <Building2 className="w-4 h-4 text-gray-400" />
                  <span>{user.department.name}</span>
                </div>
              )}
              <div className="pt-2 border-t border-gray-100 text-gray-500">
                <p>
                  নিবন্ধন:{" "}
                  {format(new Date(user.created_at), "dd MMM yyyy", {
                    locale: bn,
                  })}
                </p>
                <p className="mt-1">
                  প্রোফাইল:{" "}
                  {user.is_profile_complete ? "✅ সম্পূর্ণ" : "⏳ অসম্পূর্ণ"}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Role Management */}
          <Card className="border-green-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-green-600" />
                ভূমিকা পরিবর্তন
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Role Select */}
              <div>
                <label className="text-sm font-medium text-gray-900 block mb-1">
                  ভূমিকা
                </label>
                <select
                  value={selectedRole}
                  onChange={(e) => {
                    setSelectedRole(e.target.value);
                    setSelectedDept("");
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                >
                  <option value="citizen">নাগরিক</option>
                  <option value="police">পুলিশ</option>
                  <option value="urban_local">নগর স্থানীয়</option>
                  <option value="fire_service">অগ্নি সেবা</option>
                  <option value="health">স্বাস্থ্য</option>
                  <option value="education">শিক্ষা</option>
                  <option value="admin">অ্যাডমিন</option>
                </select>
              </div>

              {/* Department Select (only for dept roles) */}
              {isDepartmentRole(selectedRole) && (
                <div>
                  <label className="text-sm font-medium text-gray-900 block mb-1">
                    বিভাগ নির্বাচন করুন
                  </label>
                  <select
                    value={selectedDept}
                    onChange={(e) => setSelectedDept(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="">-- বিভাগ নির্বাচন করুন --</option>
                    {filteredDepts.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                  {filteredDepts.length === 0 && (
                    <p className="text-xs text-red-600 mt-1">
                      এই ধরনের কোনো বিভাগ নেই। আগে বিভাগ তৈরি করুন।
                    </p>
                  )}
                </div>
              )}

              <button
                onClick={handleSaveRole}
                disabled={
                  saving || (isDepartmentRole(selectedRole) && !selectedDept)
                }
                className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-medium transition-colors"
              >
                {saving ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Save className="w-4 h-4" />
                )}
                {saving ? "সংরক্ষণ..." : "সংরক্ষণ করুন"}
              </button>
            </CardContent>
          </Card>
        </div>

        {/* Right: Reports */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                সাম্প্রতিক রিপোর্ট ({user.reports?.length || 0})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {user.reports?.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                  <FileText className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-gray-600">কোনো রিপোর্ট নেই</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {user.reports?.map(
                    (report: {
                      id: string;
                      title: string;
                      status: string;
                      created_at: string;
                    }) => (
                      <div
                        key={report.id}
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-gray-900 truncate">
                            {report.title}
                          </p>
                          <p className="text-xs text-gray-500 mt-1">
                            {format(
                              new Date(report.created_at),
                              "dd MMM yyyy",
                              {
                                locale: bn,
                              },
                            )}
                          </p>
                        </div>
                        <Badge className={statusColors[report.status]}>
                          {statusLabels[report.status]}
                        </Badge>
                      </div>
                    ),
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
