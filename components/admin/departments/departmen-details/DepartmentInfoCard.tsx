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

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Building2, MapPin, Phone, Mail, Users, Save, X } from "lucide-react";
import Link from "next/link";
import { DepartmentDetail } from "@/app/admin/departments/actions";
import { DepartmentEditData } from "@/app/admin/departments/[id]/types";

interface DepartmentInfoCardProps {
  dept: DepartmentDetail;
  editing: boolean;
  editData: DepartmentEditData;
  saving: boolean;
  onChange: (data: DepartmentEditData) => void;
  onSave: () => void;
  onCancel: () => void;
}

export function DepartmentInfoCard({
  dept,
  editing,
  editData,
  saving,
  onChange,
  onSave,
  onCancel,
}: DepartmentInfoCardProps) {
  function updateField<K extends keyof DepartmentEditData>(
    key: K,
    value: DepartmentEditData[K],
  ) {
    onChange({ ...editData, [key]: value });
  }

  return (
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
              <label className="text-xs text-gray-600 block mb-1">নাম</label>
              <input
                type="text"
                value={editData.name}
                onChange={(e) => updateField("name", e.target.value)}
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
                onChange={(e) => updateField("division", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="text-xs text-gray-600 block mb-1">জেলা</label>
              <input
                type="text"
                value={editData.district}
                onChange={(e) => updateField("district", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div>
              <label className="text-xs text-gray-600 block mb-1">ঠিকানা</label>
              <input
                type="text"
                value={editData.address}
                onChange={(e) => updateField("address", e.target.value)}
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
                onChange={(e) => updateField("head_name", e.target.value)}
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
                onChange={(e) => updateField("head_phone", e.target.value)}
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
                onChange={(e) => updateField("head_email", e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <button
                onClick={onSave}
                disabled={saving}
                className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 text-sm font-medium"
              >
                <Save className="w-4 h-4" />
                {saving ? "সংরক্ষণ..." : "সংরক্ষণ"}
              </button>
              <button
                onClick={onCancel}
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
                <p className="font-medium text-gray-900">{dept.head_name}</p>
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
  );
}
