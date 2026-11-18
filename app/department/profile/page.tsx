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

import { useState, useEffect } from "react";
import {
  getDepartmentProfile,
  updateDepartmentProfile,
  updateMyProfile,
} from "./actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Building2,
  User,
  Phone,
  Mail,
  MapPin,
  Edit,
  Save,
  X,
  FileText,
  Users,
  CheckCircle2,
  Clock,
} from "lucide-react";
import { Tables } from "@/types/database.types";

// ✅ Use database types directly
type DepartmentRow = Tables<"departments">;
type ProfileRow = Tables<"profiles">;

interface ProfileStats {
  total: number;
  assigned: number;
  in_progress: number;
  resolved: number;
  staffCount: number;
}

interface ProfileData {
  user: Pick<
    ProfileRow,
    | "id"
    | "full_name"
    | "email"
    | "phone"
    | "role"
    | "designation"
    | "employee_id"
    | "department_id"
  >;
  department: DepartmentRow;
  stats: ProfileStats;
}

const typeLabels: Record<string, string> = {
  police: "পুলিশ",
  urban_local: "নগর স্থানীয়",
  fire_service: "অগ্নি সেবা",
  health: "স্বাস্থ্য",
  education: "শিক্ষা",
};

const roleLabels: Record<string, string> = {
  police: "পুলিশ কর্মকর্তা",
  urban_local: "নগর কর্মকর্তা",
  fire_service: "অগ্নি কর্মকর্তা",
  health: "স্বাস্থ্য কর্মকর্তা",
  education: "শিক্ষা কর্মকর্তা",
};

export default function DepartmentProfilePage() {
  const [data, setData] = useState<ProfileData | null>(null);
  const [loading, setLoading] = useState(true);
  const [editingDept, setEditingDept] = useState(false);
  const [editingMe, setEditingMe] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [deptForm, setDeptForm] = useState({
    name: "",
    address: "",
    division: "",
    district: "",
    head_name: "",
    head_email: "",
    head_phone: "",
  });

  const [myForm, setMyForm] = useState({
    full_name: "",
    phone: "",
    designation: "",
  });

  useEffect(() => {
    loadProfile();
  }, []);

  async function loadProfile() {
    setLoading(true);
    const result = await getDepartmentProfile();
    setData(result as ProfileData | null);
    if (result) {
      setDeptForm({
        name: result.department?.name || "",
        address: result.department?.address || "",
        division: result.department?.division || "",
        district: result.department?.district || "",
        head_name: result.department?.head_name || "",
        head_email: result.department?.head_email || "",
        head_phone: result.department?.head_phone || "",
      });
      setMyForm({
        full_name: result.user?.full_name || "",
        phone: result.user?.phone || "",
        designation: result.user?.designation || "",
      });
    }
    setLoading(false);
  }

  async function handleSaveDept() {
    setSaving(true);
    const result = await updateDepartmentProfile(deptForm);
    setSaving(false);
    setMessage({
      type: result.success ? "success" : "error",
      text: result.message,
    });
    if (result.success) {
      setEditingDept(false);
      loadProfile();
    }
    setTimeout(() => setMessage(null), 3000);
  }

  async function handleSaveMe() {
    setSaving(true);
    const result = await updateMyProfile(myForm);
    setSaving(false);
    setMessage({
      type: result.success ? "success" : "error",
      text: result.message,
    });
    if (result.success) {
      setEditingMe(false);
      loadProfile();
    }
    setTimeout(() => setMessage(null), 3000);
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600" />
        <p className="text-gray-600 mt-4">লোড হচ্ছে...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-12">
        <Building2 className="w-12 h-12 mx-auto text-gray-400 mb-4" />
        <p className="text-gray-600">বিভাগ তথ্য পাওয়া যায়নি</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">প্রোফাইল</h1>
        <p className="text-gray-600 mt-2">{data.department?.name}</p>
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

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-center">
          <FileText className="w-6 h-6 mx-auto text-blue-600 mb-2" />
          <p className="text-2xl font-bold text-gray-900">{data.stats.total}</p>
          <p className="text-xs text-gray-600">মোট রিপোর্ট</p>
        </div>
        <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg text-center">
          <Clock className="w-6 h-6 mx-auto text-yellow-600 mb-2" />
          <p className="text-2xl font-bold text-gray-900">
            {data.stats.in_progress}
          </p>
          <p className="text-xs text-gray-600">চলমান</p>
        </div>
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-center">
          <CheckCircle2 className="w-6 h-6 mx-auto text-green-600 mb-2" />
          <p className="text-2xl font-bold text-gray-900">
            {data.stats.resolved}
          </p>
          <p className="text-xs text-gray-600">সমাধান</p>
        </div>
        <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg text-center">
          <Users className="w-6 h-6 mx-auto text-purple-600 mb-2" />
          <p className="text-2xl font-bold text-gray-900">
            {data.stats.staffCount}
          </p>
          <p className="text-xs text-gray-600">কর্মী</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Info */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-green-600" />
                বিভাগ তথ্য
              </CardTitle>
              <button
                onClick={() => setEditingDept(!editingDept)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Edit className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          </CardHeader>
          <CardContent>
            {editingDept ? (
              <div className="space-y-3">
                {[
                  { label: "বিভাগের নাম", key: "name", type: "text" },
                  { label: "বিভাগ (অঞ্চল)", key: "division", type: "text" },
                  { label: "জেলা", key: "district", type: "text" },
                  { label: "ঠিকানা", key: "address", type: "text" },
                  { label: "প্রধানের নাম", key: "head_name", type: "text" },
                  { label: "প্রধানের ফোন", key: "head_phone", type: "text" },
                  { label: "প্রধানের ইমেইল", key: "head_email", type: "email" },
                ].map((field) => (
                  <div key={field.key}>
                    <label className="text-xs text-gray-600 block mb-1">
                      {field.label}
                    </label>
                    <input
                      type={field.type}
                      value={deptForm[field.key as keyof typeof deptForm]}
                      onChange={(e) =>
                        setDeptForm({
                          ...deptForm,
                          [field.key]: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                ))}
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={handleSaveDept}
                    disabled={saving}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 text-sm font-medium"
                  >
                    <Save className="w-4 h-4" />
                    {saving ? "সংরক্ষণ..." : "সংরক্ষণ"}
                  </button>
                  <button
                    onClick={() => setEditingDept(false)}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-xs text-gray-500">ধরন</p>
                  <p className="font-medium text-gray-900">
                    {typeLabels[data.department?.type] || data.department?.type}
                  </p>
                </div>
                {data.department?.division && (
                  <div className="flex items-center gap-2 text-gray-700">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span>{data.department.division}</span>
                  </div>
                )}
                {data.department?.district && (
                  <div className="flex items-center gap-2 text-gray-700">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span>জেলা: {data.department.district}</span>
                  </div>
                )}
                {data.department?.address && (
                  <div className="flex items-center gap-2 text-gray-700">
                    <MapPin className="w-4 h-4 text-gray-400" />
                    <span>{data.department.address}</span>
                  </div>
                )}
                {data.department?.head_name && (
                  <div className="pt-2 border-t border-gray-100">
                    <p className="text-xs text-gray-500 mb-1">বিভাগ প্রধান</p>
                    <p className="font-medium">{data.department.head_name}</p>
                    {data.department.head_phone && (
                      <a
                        href={`tel:${data.department.head_phone}`}
                        className="flex items-center gap-1 text-green-600 hover:text-green-700 mt-1"
                      >
                        <Phone className="w-3 h-3" />
                        {data.department.head_phone}
                      </a>
                    )}
                    {data.department.head_email && (
                      <a
                        href={`mailto:${data.department.head_email}`}
                        className="flex items-center gap-1 text-green-600 hover:text-green-700 mt-1"
                      >
                        <Mail className="w-3 h-3" />
                        {data.department.head_email}
                      </a>
                    )}
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* My Profile */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-green-600" />
                আমার প্রোফাইল
              </CardTitle>
              <button
                onClick={() => setEditingMe(!editingMe)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <Edit className="w-4 h-4 text-gray-600" />
              </button>
            </div>
          </CardHeader>
          <CardContent>
            {editingMe ? (
              <div className="space-y-3">
                {[
                  { label: "পূর্ণ নাম", key: "full_name", type: "text" },
                  { label: "ফোন", key: "phone", type: "text" },
                  { label: "পদবী", key: "designation", type: "text" },
                ].map((field) => (
                  <div key={field.key}>
                    <label className="text-xs text-gray-600 block mb-1">
                      {field.label}
                    </label>
                    <input
                      type={field.type}
                      value={myForm[field.key as keyof typeof myForm]}
                      onChange={(e) =>
                        setMyForm({ ...myForm, [field.key]: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                ))}
                <div className="flex gap-2 pt-2">
                  <button
                    onClick={handleSaveMe}
                    disabled={saving}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 text-sm font-medium"
                  >
                    <Save className="w-4 h-4" />
                    {saving ? "সংরক্ষণ..." : "সংরক্ষণ"}
                  </button>
                  <button
                    onClick={() => setEditingMe(false)}
                    className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-3 text-sm">
                <div className="flex items-center gap-3 pb-3 border-b border-gray-100">
                  <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center">
                    <span className="text-green-700 font-bold text-xl">
                      {data.user?.full_name?.charAt(0) || "U"}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 text-base">
                      {data.user?.full_name}
                    </p>
                    <p className="text-xs text-gray-600">
                      {roleLabels[data.user?.role] || data.user?.role}
                    </p>
                    {data.user?.designation && (
                      <p className="text-xs text-gray-500">
                        {data.user.designation}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 text-gray-700">
                  <Mail className="w-4 h-4 text-gray-400" />
                  <span className="truncate">{data.user?.email}</span>
                </div>

                {data.user?.phone && (
                  <div className="flex items-center gap-2 text-gray-700">
                    <Phone className="w-4 h-4 text-gray-400" />
                    <a
                      href={`tel:${data.user.phone}`}
                      className="text-green-600 hover:text-green-700"
                    >
                      {data.user.phone}
                    </a>
                  </div>
                )}

                {data.user?.employee_id && (
                  <div className="pt-2 border-t border-gray-100">
                    <p className="text-xs text-gray-500">কর্মচারী আইডি</p>
                    <p className="font-medium">{data.user.employee_id}</p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
