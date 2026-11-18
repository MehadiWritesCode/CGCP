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
import { Users, UserPlus, UserMinus } from "lucide-react";
import { DepartmentDetail } from "@/app/admin/departments/actions";

interface StaffListCardProps {
  staff: DepartmentDetail["staff"];
  staffCount: number;
  removing: string | null;
  onShowAssignModal: () => void;
  onRemove: (userId: string, userName: string) => void;
}

export function StaffListCard({
  staff,
  staffCount,
  removing,
  onShowAssignModal,
  onRemove,
}: StaffListCardProps) {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            কর্মী তালিকা ({staffCount}জন)
          </CardTitle>
          <button
            onClick={onShowAssignModal}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
          >
            <UserPlus className="w-4 h-4" />
            কর্মী যোগ করুন
          </button>
        </div>
      </CardHeader>
      <CardContent>
        {staff.length === 0 ? (
          <div className="text-center py-8 bg-gray-50 rounded-lg">
            <Users className="w-12 h-12 mx-auto text-gray-300 mb-3" />
            <p className="text-gray-600">কোনো কর্মী নেই</p>
            <button
              onClick={onShowAssignModal}
              className="mt-3 text-green-600 hover:text-green-700 font-medium text-sm"
            >
              + কর্মী যোগ করুন
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {staff.map((member) => (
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
                    <p className="text-sm text-gray-600">{member.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => onRemove(member.id, member.full_name)}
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
  );
}
