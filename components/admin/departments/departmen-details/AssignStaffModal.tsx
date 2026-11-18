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

import { Search, X } from "lucide-react";
import { AvailableCitizen } from "@/app/admin/departments/actions";

interface AssignStaffModalProps {
  open: boolean;
  availableUsers: AvailableCitizen[];
  selectedUsers: string[];
  searchQuery: string;
  assigning: boolean;
  onSearchChange: (query: string) => void;
  onToggleUser: (userId: string) => void;
  onAssign: () => void;
  onClose: () => void;
}

export function AssignStaffModal({
  open,
  availableUsers,
  selectedUsers,
  searchQuery,
  assigning,
  onSearchChange,
  onToggleUser,
  onAssign,
  onClose,
}: AssignStaffModalProps) {
  if (!open) return null;

  const filteredUsers = availableUsers.filter(
    (u) =>
      u.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-xl w-full max-w-lg max-h-[80vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-bold text-gray-900">কর্মী যোগ করুন</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 border-b border-gray-200">
          <div className="relative">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="নাম বা ইমেইল দিয়ে খুঁজুন..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
          </div>
          {selectedUsers.length > 0 && (
            <p className="text-sm text-green-600 mt-2">
              {selectedUsers.length}জন নির্বাচিত
            </p>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {filteredUsers.length === 0 ? (
            <p className="text-center text-gray-600 py-8">
              কোনো ব্যবহারকারী পাওয়া যায়নি
            </p>
          ) : (
            filteredUsers.map((user) => (
              <div
                key={user.id}
                onClick={() => onToggleUser(user.id)}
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
                  <p className="text-xs text-gray-600 truncate">{user.email}</p>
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

        <div className="p-4 border-t border-gray-200 flex gap-3">
          <button
            onClick={onAssign}
            disabled={assigning || selectedUsers.length === 0}
            className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 font-medium transition-colors"
          >
            {assigning
              ? "যোগ করা হচ্ছে..."
              : `${selectedUsers.length}জন যোগ করুন`}
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 font-medium"
          >
            বাতিল
          </button>
        </div>
      </div>
    </div>
  );
}
