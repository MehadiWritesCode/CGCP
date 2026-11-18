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

import { use, useState, useEffect } from "react";
import {
  getDepartmentDetail,
  updateDepartment,
  removeUserFromDepartment,
  bulkAssignUsersToDepartment,
  getAvailableCitizens,
  type DepartmentDetail,
  type AvailableCitizen,
} from "../actions";
import { Building2 } from "lucide-react";
import Link from "next/link";
import { DepartmentHeader } from "@/components/admin/departments/departmen-details/DepartmentHeader";
import { MessageBanner } from "@/components/admin/departments/departmen-details/MessageBanner";
import { DepartmentInfoCard } from "@/components/admin/departments/departmen-details/DepartmentInfoCard";
import { StaffListCard } from "@/components/admin/departments/departmen-details/StaffListCard";
import { AssignStaffModal } from "@/components/admin/departments/departmen-details/AssignStaffModal";
import type { DepartmentEditData, MessageState } from "./types";

export default function DepartmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);

  const [dept, setDept] = useState<DepartmentDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [availableUsers, setAvailableUsers] = useState<AvailableCitizen[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [assigning, setAssigning] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [message, setMessage] = useState<MessageState>(null);

  const [editData, setEditData] = useState<DepartmentEditData>({
    name: "",
    address: "",
    division: "",
    district: "",
    head_name: "",
    head_email: "",
    head_phone: "",
  });

  useEffect(() => {
    loadDept();
  }, [id]);

  async function loadDept() {
    setLoading(true);
    const data = await getDepartmentDetail(id);
    setDept(data);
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

  function showMessage(type: "success" | "error", text: string) {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 3000);
  }

  async function handleSave() {
    setSaving(true);
    const result = await updateDepartment(id, editData);
    setSaving(false);
    if (result.success) {
      showMessage("success", result.message);
      setEditing(false);
      loadDept();
    } else {
      showMessage("error", result.message);
    }
  }

  async function loadAvailableUsers() {
    const data = await getAvailableCitizens();
    setAvailableUsers(data);
  }

  async function handleShowAssignModal() {
    setShowAssignModal(true);
    await loadAvailableUsers();
  }

  function closeAssignModal() {
    setShowAssignModal(false);
    setSelectedUsers([]);
    setSearchQuery("");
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
      showMessage("success", result.message);
      closeAssignModal();
      loadDept();
    } else {
      showMessage("error", result.message);
    }
  }

  async function handleRemove(userId: string, userName: string) {
    if (!confirm(`${userName} কে এই বিভাগ থেকে সরাতে চান?`)) return;
    setRemoving(userId);
    const result = await removeUserFromDepartment(userId);
    setRemoving(null);
    if (result.success) {
      showMessage("success", result.message);
      loadDept();
    } else {
      showMessage("error", result.message);
    }
  }

  function toggleUserSelect(userId: string) {
    setSelectedUsers((prev) =>
      prev.includes(userId)
        ? prev.filter((id) => id !== userId)
        : [...prev, userId],
    );
  }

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
      <DepartmentHeader
        name={dept.name}
        type={dept.type}
        onToggleEdit={() => setEditing((prev) => !prev)}
      />

      <MessageBanner message={message} />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <DepartmentInfoCard
            dept={dept}
            editing={editing}
            editData={editData}
            saving={saving}
            onChange={setEditData}
            onSave={handleSave}
            onCancel={() => setEditing(false)}
          />
        </div>

        <div className="lg:col-span-2 space-y-6">
          <StaffListCard
            staff={dept.staff}
            staffCount={dept.staff_count}
            removing={removing}
            onShowAssignModal={handleShowAssignModal}
            onRemove={handleRemove}
          />
        </div>
      </div>

      <AssignStaffModal
        open={showAssignModal}
        availableUsers={availableUsers}
        selectedUsers={selectedUsers}
        searchQuery={searchQuery}
        assigning={assigning}
        onSearchChange={setSearchQuery}
        onToggleUser={toggleUserSelect}
        onAssign={handleAssign}
        onClose={closeAssignModal}
      />
    </div>
  );
}
