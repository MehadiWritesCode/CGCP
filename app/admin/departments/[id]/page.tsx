"use client";

import { use, useState, useEffect } from "react";
import {
  getDepartmentDetail,
  updateDepartment,
  removeUserFromDepartment,
  bulkAssignUsersToDepartment,
} from "../actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Users,
  ChevronLeft,
  UserPlus,
  UserMinus,
  Building2,
  Phone,
  Mail,
  MapPin,
  Edit,
  Save,
  X,
  Search,
} from "lucide-react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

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

interface DeptDetail {
  id: string;
  name: string;
  type: string;
  address: string | null;
  division: string | null;
  district: string | null;
  head_name: string | null;
  head_email: string | null;
  head_phone: string | null;
  is_active: boolean;
  staff_count: number;
  staff: Array<{
    id: string;
    full_name: string;
    email: string;
    role: string;
  }>;
}

interface Citizen {
  id: string;
  full_name: string;
  email: string;
  role: string;
}

export default function DepartmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [dept, setDept] = useState<DeptDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [availableUsers, setAvailableUsers] = useState<Citizen[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const [editData, setEditData] = useState({
    name: "",
    address: "",
    division: "",
    district: "",
    head_name: "",
    head_email: "",
    head_phone: "",
  });

  const supabase = createClient();

  useEffect(() => {
    loadDept();
  }, [id]);

  async function loadDept() {
    setLoading(true);
    const data = await getDepartmentDetail(id);
    setDept(data as DeptDetail | null);
    if (data) {
      setEditData({
        name: data.name,
        address: data.address || "",
        division: data.division || "",
        district: data.district || "",
        head_name: data.head_name || "",
        head_email: data.head_email || "",
        head_phone: data.head_phone || "",
      });
    }
    setLoading(false);
  }

  async function handleSave() {
    setSaving(true);
    const result = await updateDepartment(id, editData);
    setSaving(false);
    if (result.success) {
      setMessage({ type: "success", text: result.message });
      setEditing(false);
      loadDept();
    } else {
      setMessage({ type: "error", text: result.message });
    }
    setTimeout(() => setMessage(null), 3000);
  }

  async function loadAvailableUsers() {
    const { data } = await supabase
      .from("profiles")
      .select("id, full_name, email, role")
      .eq("role", "citizen")
      .order("full_name");
    setAvailableUsers(data || []);
  }

  async function handleShowAssignModal() {
    setShowAssignModal(true);
    await loadAvailableUsers();
  }

  async function handleAssign() {
    if (selectedUsers.length === 0) return;
    setAssigning(true);
    const deptType = dept?.type || "police";
    const result = await bulkAssignUsersToDepartment(
      selectedUsers,
      id,
      deptType,
    );
    setAssigning(false);
    if (result.success) {
      setMessage({ type: "success", text: result.message });
      setShowAssignModal(false);
      setSelectedUsers([]);
      loadDept();
    } else {
      setMessage({ type: "error", text: result.message });
    }
    setTimeout(() => setMessage(null), 3000);
  }

  async function handleRemove(userId: string, userName: string) {
    if (!confirm(`${userName} কে এই বিভাগ থেকে সরাতে চান?`)) return;
    setRemoving(userId);
    const result = await removeUserFromDepartment(userId);
    setRemoving(null);
    if (result.success) {
      setMessage({ type: "success", text: result.message });
      loadDept();
    } else {
      setMessage({ type: "error", text: result.message });
    }
    setTimeout(() => setMessage(null), 3000);
  }

  function toggleUserSelect(userId: string) {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId],
    );
  }

  const filteredUsers = availableUsers.filter(
    (u) =>
      u.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
        <p className="text-gray-600 mt-4">লোড হচ্ছে...</p>
      </div>
    );
  }

  if (!dept) {
    return (
      <div className="text-center py-12">
        <Building2 className="w-12 h-12 mx-auto text-gray-400 mb-4" />
        <p className="text-gray-600">বিভাগ পাওয়া যায়নি</p>
        <Link
          href="/admin/departments"
          className="text-green-600 hover:underline mt-2 block"
        >
          ← বিভাগ তালিকায় ফিরুন
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link
          href="/admin/departments"
          className="p-2 hover:bg-gray-100 rounded-lg"
        >
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900">{dept.name}</h1>
          <Badge className={typeColors[dept.type]}>
            {typeLabels[dept.type]}
          </Badge>
        </div>
        <button
          onClick={() => setEditing(!editing)}
          className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
        >
          <Edit className="w-4 h-4" />
          সম্পাদনা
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
        {/* Left: Department Info */}
        <div className="lg:col-span-1 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5" />
                বিভাগ তথ্য
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {editing ? (
                <div className="space-y-3">
                  <div>
                    <label className="text-xs text-gray-600 block mb-1">
                      নাম
                    </label>
                    <input
                      type="text"
                      value={editData.name}
                      onChange={(e) =>
                        setEditData({ ...editData, name: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600 block mb-1">
                      বিভাগ (অঞ্চল)
                    </label>
                    <input
                      type="text"
                      value={editData.division}
                      onChange={(e) =>
                        setEditData({ ...editData, division: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600 block mb-1">
                      জেলা
                    </label>
                    <input
                      type="text"
                      value={editData.district}
                      onChange={(e) =>
                        setEditData({ ...editData, district: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600 block mb-1">
                      ঠিকানা
                    </label>
                    <input
                      type="text"
                      value={editData.address}
                      onChange={(e) =>
                        setEditData({ ...editData, address: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600 block mb-1">
                      প্রধানের নাম
                    </label>
                    <input
                      type="text"
                      value={editData.head_name}
                      onChange={(e) =>
                        setEditData({ ...editData, head_name: e.target.value })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600 block mb-1">
                      প্রধানের ফোন
                    </label>
                    <input
                      type="text"
                      value={editData.head_phone}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          head_phone: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-gray-600 block mb-1">
                      প্রধানের ইমেইল
                    </label>
                    <input
                      type="email"
                      value={editData.head_email}
                      onChange={(e) =>
                        setEditData({
                          ...editData,
                          head_email: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                    />
                  </div>
                  <div className="flex gap-2 pt-2">
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 text-sm font-medium"
                    >
                      <Save className="w-4 h-4" />
                      {saving ? "সংরক্ষণ..." : "সংরক্ষণ"}
                    </button>
                    <button
                      onClick={() => setEditing(false)}
                      className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 text-sm"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 text-sm">
                  {dept.division && (
                    <div className="flex items-center gap-2 text-gray-700">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span>{dept.division}</span>
                    </div>
                  )}
                  {dept.district && (
                    <div className="flex items-center gap-2 text-gray-700">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span>জেলা: {dept.district}</span>
                    </div>
                  )}
                  {dept.address && (
                    <div className="flex items-center gap-2 text-gray-700">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span>{dept.address}</span>
                    </div>
                  )}
                  {dept.head_name && (
                    <div className="pt-2 border-t border-gray-100">
                      <p className="text-xs text-gray-500 mb-1">বিভাগ প্রধান</p>
                      <p className="font-medium text-gray-900">
                        {dept.head_name}
                      </p>
                      {dept.head_phone && (
                        <Link
                          href={`tel:${dept.head_phone}`}
                          className="flex items-center gap-1 text-green-600 hover:text-green-700 mt-1"
                        >
                          <Phone className="w-3 h-3" />
                          {dept.head_phone}
                        </Link>
                      )}
                      {dept.head_email && (
                        <Link
                          href={`mailto:${dept.head_email}`}
                          className="flex items-center gap-1 text-green-600 hover:text-green-700 mt-1"
                        >
                          <Mail className="w-3 h-3" />
                          {dept.head_email}
                        </Link>
                      )}
                    </div>
                  )}
                  <div className="pt-2 border-t border-gray-100">
                    <div className="flex items-center gap-2 text-gray-700">
                      <Users className="w-4 h-4 text-gray-400" />
                      <span>{dept.staff_count}জন কর্মী</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right: Staff Management */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  কর্মী তালিকা ({dept.staff_count}জন)
                </CardTitle>
                <button
                  onClick={handleShowAssignModal}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
                >
                  <UserPlus className="w-4 h-4" />
                  কর্মী যোগ করুন
                </button>
              </div>
            </CardHeader>
            <CardContent>
              {dept.staff.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                  <Users className="w-12 h-12 mx-auto text-gray-300 mb-3" />
                  <p className="text-gray-600">কোনো কর্মী নেই</p>
                  <button
                    onClick={handleShowAssignModal}
                    className="mt-3 text-green-600 hover:text-green-700 font-medium text-sm"
                  >
                    + কর্মী যোগ করুন
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {dept.staff.map((member) => (
                    <div
                      key={member.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                          <span className="text-green-700 font-bold text-sm">
                            {member.full_name?.charAt(0) || "U"}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">
                            {member.full_name}
                          </p>
                          <p className="text-sm text-gray-600">
                            {member.email}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={() =>
                          handleRemove(member.id, member.full_name)
                        }
                        disabled={removing === member.id}
                        className="flex items-center gap-1 px-3 py-1.5 bg-red-50 text-red-600 rounded-lg hover:bg-red-100 transition-colors text-sm disabled:opacity-50"
                      >
                        {removing === member.id ? (
                          <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            <UserMinus className="w-4 h-4" />
                            সরান
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Assign Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl w-full max-w-lg max-h-[80vh] flex flex-col shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900">
                কর্মী যোগ করুন
              </h2>
              <button
                onClick={() => {
                  setShowAssignModal(false);
                  setSelectedUsers([]);
                  setSearchQuery("");
                }}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Search */}
            <div className="p-4 border-b border-gray-200">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="নাম বা ইমেইল দিয়ে খুঁজুন..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
                />
              </div>
              {selectedUsers.length > 0 && (
                <p className="text-sm text-green-600 mt-2">
                  {selectedUsers.length}জন নির্বাচিত
                </p>
              )}
            </div>

            {/* User List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {filteredUsers.length === 0 ? (
                <p className="text-center text-gray-600 py-8">
                  কোনো ব্যবহারকারী পাওয়া যায়নি
                </p>
              ) : (
                filteredUsers.map((user) => (
                  <div
                    key={user.id}
                    onClick={() => toggleUserSelect(user.id)}
                    className={`flex items-center gap-3 p-3 rounded-lg cursor-pointer transition-colors ${
                      selectedUsers.includes(user.id)
                        ? "bg-green-50 border-2 border-green-500"
                        : "bg-gray-50 border-2 border-transparent hover:border-gray-200"
                    }`}
                  >
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-green-700 font-bold text-xs">
                        {user.full_name?.charAt(0) || "U"}
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 text-sm">
                        {user.full_name}
                      </p>
                      <p className="text-xs text-gray-600 truncate">
                        {user.email}
                      </p>
                    </div>
                    {selectedUsers.includes(user.id) && (
                      <div className="w-5 h-5 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-xs">✓</span>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 border-t border-gray-200 flex gap-3">
              <button
                onClick={handleAssign}
                disabled={assigning || selectedUsers.length === 0}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-medium transition-colors"
              >
                {assigning
                  ? "যোগ করা হচ্ছে..."
                  : `${selectedUsers.length}জন যোগ করুন`}
              </button>
              <button
                onClick={() => {
                  setShowAssignModal(false);
                  setSelectedUsers([]);
                  setSearchQuery("");
                }}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium"
              >
                বাতিল
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
