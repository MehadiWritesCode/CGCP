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
  getAllDepartments,
  createDepartment,
  deleteDepartment,
} from "./actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type { Database } from "@/types/database.types";
import {
  Building2,
  Plus,
  Trash2,
  Users,
  Eye,
  Search,
  ChevronDown,
  ChevronRight,
  MapPin,
} from "lucide-react";
import Link from "next/link";

const typeLabels: Record<string, string> = {
  police: "পুলিশ",
  urban_local: "নগর স্থানীয়",
  fire_service: "অগ্নি সেবা",
  health: "স্বাস্থ্য",
  education: "শিক্ষা",
};

const typeColors: Record<string, string> = {
  police: "bg-blue-100 text-blue-800",
  urban_local: "bg-green-100 text-green-800",
  fire_service: "bg-red-100 text-red-800",
  health: "bg-purple-100 text-purple-800",
  education: "bg-yellow-100 text-yellow-800",
};

type Department = {
  id: string;
  name: string;
  type: string;
  division: string | null;
  district: string | null;
  head_name: string | null;
  is_active: boolean;
  staff_count: number;
};

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [creating, setCreating] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [expandedType, setExpandedType] = useState<string | null>(null);
  const [expandedDistrict, setExpandedDistrict] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    type: "police",
    division: "",
    district: "",
    address: "",
    head_name: "",
    head_email: "",
    head_phone: "",
  });

  useEffect(() => {
    loadDepartments();
  }, []);

  async function loadDepartments() {
    setLoading(true);
    const data = await getAllDepartments();
    setDepartments((data as Department[]) || []);
    setLoading(false);
  }

  async function handleCreate() {
    if (!formData.name || !formData.type) return;
    setCreating(true);
    const result = await createDepartment(
      formData.name,
      formData.type as Database["public"]["Enums"]["department_type"],
      formData.division || undefined,
      formData.district || undefined,
      formData.address || undefined,
      formData.head_name || undefined,
      formData.head_email || undefined,
      formData.head_phone || undefined,
    );
    setCreating(false);
    if (result.success) {
      setMessage({ type: "success", text: result.message });
      setShowCreateForm(false);
      setFormData({
        name: "",
        type: "police",
        division: "",
        district: "",
        address: "",
        head_name: "",
        head_email: "",
        head_phone: "",
      });
      loadDepartments();
    } else {
      setMessage({ type: "error", text: result.message });
    }
    setTimeout(() => setMessage(null), 3000);
  }

  async function handleDelete(deptId: string) {
    if (!confirm("এই বিভাগ মুছে ফেলতে চান?")) return;
    setDeleting(deptId);
    const result = await deleteDepartment(deptId);
    setDeleting(null);
    if (result.success) {
      setMessage({ type: "success", text: result.message });
      loadDepartments();
    } else {
      setMessage({ type: "error", text: result.message });
    }
    setTimeout(() => setMessage(null), 3000);
  }

  // Group departments by type, then by district
  const groupedByType = departments.reduce(
    (acc, d) => {
      if (!acc[d.type]) acc[d.type] = [];
      acc[d.type].push(d);
      return acc;
    },
    {} as Record<string, Department[]>,
  );

  function groupByDistrict(deptList: Department[]) {
    return deptList.reduce(
      (acc, d) => {
        const key = d.district || "অজানা জেলা";
        if (!acc[key]) acc[key] = [];
        acc[key].push(d);
        return acc;
      },
      {} as Record<string, Department[]>,
    );
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
        <p className="text-gray-600 mt-4">লোড করা হচ্ছে...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">বিভাগ পরিচালনা</h1>
          <p className="text-gray-600 mt-2">মোট {departments.length}টি বিভাগ</p>
        </div>
        <Button
          onClick={() => setShowCreateForm(!showCreateForm)}
          className="bg-green-600 hover:bg-green-700 text-white"
        >
          <Plus className="w-4 h-4 mr-2" />
          নতুন বিভাগ
        </Button>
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

      {/* Create Form */}
      {showCreateForm && (
        <Card className="border-green-200">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-green-600" />
              নতুন বিভাগ তৈরি করুন
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Name */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">
                  বিভাগের নাম *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="যেমন: ঢাকা মেট্রোপলিটন পুলিশ"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                />
              </div>

              {/* Type */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">
                  বিভাগের ধরন *
                </label>
                <select
                  value={formData.type}
                  onChange={(e) =>
                    setFormData({ ...formData, type: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                >
                  <option value="police">পুলিশ</option>
                  <option value="urban_local">নগর স্থানীয়</option>
                  <option value="fire_service">অগ্নি সেবা</option>
                  <option value="health">স্বাস্থ্য</option>
                  <option value="education">শিক্ষা</option>
                </select>
              </div>

              {/* Division */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">
                  বিভাগ (অঞ্চল)
                </label>
                <input
                  type="text"
                  value={formData.division}
                  onChange={(e) =>
                    setFormData({ ...formData, division: e.target.value })
                  }
                  placeholder="যেমন: ঢাকা"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                />
              </div>

              {/* District */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">
                  জেলা
                </label>
                <input
                  type="text"
                  value={formData.district}
                  onChange={(e) =>
                    setFormData({ ...formData, district: e.target.value })
                  }
                  placeholder="যেমন: ঢাকা"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                />
              </div>

              {/* Head Name */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">
                  প্রধানের নাম
                </label>
                <input
                  type="text"
                  value={formData.head_name}
                  onChange={(e) =>
                    setFormData({ ...formData, head_name: e.target.value })
                  }
                  placeholder="যেমন: মোহাম্মদ আলী"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                />
              </div>

              {/* Head Phone */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">
                  প্রধানের ফোন
                </label>
                <input
                  type="text"
                  value={formData.head_phone}
                  onChange={(e) =>
                    setFormData({ ...formData, head_phone: e.target.value })
                  }
                  placeholder="যেমন: 01712345678"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                />
              </div>

              {/* Head Email */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">
                  প্রধানের ইমেইল
                </label>
                <input
                  type="email"
                  value={formData.head_email}
                  onChange={(e) =>
                    setFormData({ ...formData, head_email: e.target.value })
                  }
                  placeholder="example@mail.com"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                />
              </div>

              {/* Address */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-1">
                  ঠিকানা
                </label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) =>
                    setFormData({ ...formData, address: e.target.value })
                  }
                  placeholder="বিভাগের ঠিকানা"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                />
              </div>
            </div>

            {/* Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                onClick={handleCreate}
                disabled={creating || !formData.name}
                className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-medium transition-colors"
              >
                {creating ? "তৈরি হচ্ছে..." : "তৈরি করুন"}
              </button>
              <button
                onClick={() => setShowCreateForm(false)}
                className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium transition-colors"
              >
                বাতিল
              </button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Type Groups */}
      {departments.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
          <Building2 className="w-12 h-12 mx-auto text-gray-300 mb-4" />
          <p className="text-gray-600">কোনো বিভাগ নেই</p>
          <button
            onClick={() => setShowCreateForm(true)}
            className="mt-4 text-green-600 hover:text-green-700 font-medium"
          >
            + নতুন বিভাগ তৈরি করুন
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {Object.entries(typeLabels).map(([type, label]) => {
            const deptList = groupedByType[type] || [];
            const isTypeExpanded = expandedType === type;
            const districtGroups = groupByDistrict(deptList);

            return (
              <div
                key={type}
                className="bg-white rounded-xl border border-gray-200 overflow-hidden"
              >
                {/* Type Group Header */}
                <button
                  onClick={() => {
                    setExpandedType(isTypeExpanded ? null : type);
                    setExpandedDistrict(null);
                    setSearch("");
                  }}
                  className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Building2 className="w-5 h-5 text-gray-500" />
                    <span className="font-semibold text-gray-900">{label}</span>
                    <Badge className={typeColors[type]}>
                      {deptList.length}টি বিভাগ
                    </Badge>
                  </div>
                  {isTypeExpanded ? (
                    <ChevronDown className="w-5 h-5 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  )}
                </button>

                {/* Districts inside Type */}
                {isTypeExpanded && (
                  <div className="border-t border-gray-100 p-4 space-y-3">
                    {/* Search within this type */}
                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                      <input
                        type="text"
                        placeholder="জেলা বা বিভাগের নাম দিয়ে খুঁজুন..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                      />
                    </div>

                    {Object.entries(districtGroups)
                      .filter(([district, list]) => {
                        if (!search) return true;
                        const s = search.toLowerCase();
                        return (
                          district.toLowerCase().includes(s) ||
                          list.some((d) => d.name.toLowerCase().includes(s))
                        );
                      })
                      .map(([district, list]) => {
                        const districtKey = `${type}-${district}`;
                        const isDistrictExpanded =
                          expandedDistrict === districtKey || !!search;

                        const visibleList = search
                          ? list.filter(
                              (d) =>
                                d.name
                                  .toLowerCase()
                                  .includes(search.toLowerCase()) ||
                                district
                                  .toLowerCase()
                                  .includes(search.toLowerCase()),
                            )
                          : list;

                        return (
                          <div
                            key={districtKey}
                            className="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden"
                          >
                            {/* District Header */}
                            <button
                              onClick={() =>
                                setExpandedDistrict(
                                  isDistrictExpanded ? null : districtKey,
                                )
                              }
                              className="w-full flex items-center justify-between p-3 hover:bg-gray-100 transition-colors"
                            >
                              <div className="flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-gray-500" />
                                <span className="font-medium text-gray-900 text-sm">
                                  {district}
                                </span>
                                <Badge className="bg-gray-200 text-gray-700">
                                  {list.length}টি
                                </Badge>
                              </div>
                              {isDistrictExpanded ? (
                                <ChevronDown className="w-4 h-4 text-gray-400" />
                              ) : (
                                <ChevronRight className="w-4 h-4 text-gray-400" />
                              )}
                            </button>

                            {/* Cards Grid */}
                            {isDistrictExpanded && (
                              <div className="border-t border-gray-200 p-3 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {visibleList.map((dept) => (
                                  <Card
                                    key={dept.id}
                                    className="hover:shadow-md transition-shadow border-l-4 border-l-green-600 bg-white"
                                  >
                                    <CardContent className="p-5">
                                      {/* Header */}
                                      <div className="flex items-start justify-between mb-3">
                                        <div className="flex-1 min-w-0">
                                          <h3 className="font-semibold text-gray-900 truncate">
                                            {dept.name}
                                          </h3>
                                          <div className="flex items-center gap-2 mt-1">
                                            <Badge
                                              className={typeColors[dept.type]}
                                            >
                                              {typeLabels[dept.type]}
                                            </Badge>
                                            {!dept.is_active && (
                                              <Badge className="bg-red-100 text-red-800">
                                                নিষ্ক্রিয়
                                              </Badge>
                                            )}
                                          </div>
                                        </div>
                                      </div>

                                      {/* Info */}
                                      <div className="space-y-1 text-sm text-gray-600 mb-4">
                                        {dept.division && (
                                          <p>বিভাগ (অঞ্চল): {dept.division}</p>
                                        )}
                                        {dept.district && (
                                          <p>জেলা: {dept.district}</p>
                                        )}
                                        {dept.head_name && (
                                          <p>প্রধান: {dept.head_name}</p>
                                        )}
                                      </div>

                                      {/* Staff Count */}
                                      <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                                        <Users className="w-4 h-4" />
                                        <span>{dept.staff_count}জন কর্মী</span>
                                      </div>

                                      {/* Actions */}
                                      <div className="flex gap-2">
                                        <Link
                                          href={`/admin/departments/${dept.id}`}
                                          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors text-sm font-medium"
                                        >
                                          <Eye className="w-4 h-4" />
                                          বিস্তারিত
                                        </Link>
                                        <button
                                          onClick={() => handleDelete(dept.id)}
                                          disabled={deleting === dept.id}
                                          className="px-3 py-2 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors disabled:opacity-50"
                                        >
                                          {deleting === dept.id ? (
                                            <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
                                          ) : (
                                            <Trash2 className="w-4 h-4" />
                                          )}
                                        </button>
                                      </div>
                                    </CardContent>
                                  </Card>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
