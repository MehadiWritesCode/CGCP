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
import { getAllUsers } from "./actions";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Search, Eye, AlertCircle } from "lucide-react";
import Link from "next/link";
import { format } from "date-fns";
import { bn } from "date-fns/locale";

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

type User = {
  id: string;
  full_name: string;
  email: string;
  role: string;
  phone: string | null;
  is_active: boolean;
  is_profile_complete: boolean;
  created_at: string;
  department: { id: string; name: string; type: string } | null;
};

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");

  async function loadUsers() {
    setLoading(true);
    const data = await getAllUsers();
    setUsers((data as User[]) || []);
    setLoading(false);
  }

  useEffect(() => {
    loadUsers();
  }, []);

  // Derive filtered users directly instead of useEffect + extra state
  let filteredUsers = users;
  if (roleFilter !== "all") {
    filteredUsers = filteredUsers.filter((u) => u.role === roleFilter);
  }
  if (search) {
    filteredUsers = filteredUsers.filter(
      (u) =>
        u.full_name?.toLowerCase().includes(search.toLowerCase()) ||
        u.email?.toLowerCase().includes(search.toLowerCase()),
    );
  }

  // Count by role
  const roleCounts = users.reduce(
    (acc, u) => {
      acc[u.role] = (acc[u.role] || 0) + 1;
      return acc;
    },
    {} as Record<string, number>,
  );

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
        <p className="text-gray-600 mt-4">লোড হচ্ছে...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          ব্যবহারকারী পরিচালনা
        </h1>
        <p className="text-gray-600 mt-2">মোট {users.length}জন ব্যবহারকারী</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          {
            role: "citizen",
            label: "নাগরিক",
            color: "bg-gray-50 border-gray-200",
          },
          {
            role: "police",
            label: "পুলিশ",
            color: "bg-blue-50 border-blue-200",
          },
          {
            role: "urban_local",
            label: "নগর স্থানীয়",
            color: "bg-green-50 border-green-200",
          },
          {
            role: "admin",
            label: "অ্যাডমিন",
            color: "bg-orange-50 border-orange-200",
          },
        ].map((item) => (
          <div
            key={item.role}
            className={`p-3 rounded-lg border ${item.color} text-center cursor-pointer`}
            onClick={() =>
              setRoleFilter(roleFilter === item.role ? "all" : item.role)
            }
          >
            <p className="text-2xl font-bold text-gray-900">
              {roleCounts[item.role] || 0}
            </p>
            <p className="text-xs text-gray-600 mt-1">{item.label}</p>
          </div>
        ))}
      </div>

      {/* Filter + Search */}
      <div className="flex flex-col md:flex-row gap-3">
        {/* Role Filter */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setRoleFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              roleFilter === "all"
                ? "bg-green-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            সব ({users.length})
          </button>
          {Object.entries(roleLabels).map(([role, label]) => (
            <button
              key={role}
              onClick={() => setRoleFilter(roleFilter === role ? "all" : role)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                roleFilter === role
                  ? "bg-green-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {label} ({roleCounts[role] || 0})
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="নাম বা ইমেইল খুঁজুন..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
      </div>

      {/* Users List */}
      <div className="space-y-3">
        {filteredUsers.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
            <Users className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-600">কোনো ব্যবহারকারী পাওয়া যায়নি</p>
          </div>
        ) : (
          filteredUsers.map((user) => (
            <Card key={user.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-4">
                  {/* Left: User Info */}
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    {/* Avatar */}
                    <div
                      className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${
                        user.is_active ? "bg-green-100" : "bg-gray-100"
                      }`}
                    >
                      <span
                        className={`font-bold text-sm ${
                          user.is_active ? "text-green-700" : "text-gray-500"
                        }`}
                      >
                        {user.full_name?.charAt(0) || "U"}
                      </span>
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium text-gray-900 truncate">
                          {user.full_name}
                        </p>
                        {!user.is_active && (
                          <span className="text-xs text-red-600 bg-red-50 px-2 py-0.5 rounded-full">
                            নিষ্ক্রিয়
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 truncate">
                        {user.email}
                      </p>
                      {user.department && (
                        <p className="text-xs text-green-600 mt-0.5">
                          📍 {user.department.name}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right: Role + Actions */}
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="hidden md:block text-right">
                      <Badge className={roleColors[user.role]}>
                        {roleLabels[user.role]}
                      </Badge>
                      <p className="text-xs text-gray-500 mt-1">
                        {format(new Date(user.created_at), "dd MMM yyyy", {
                          locale: bn,
                        })}
                      </p>
                    </div>
                    <Link
                      href={`/admin/users/${user.id}`}
                      className="flex items-center gap-1 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors text-sm"
                    >
                      <Eye className="w-4 h-4" />
                      বিস্তারিত
                    </Link>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* Footer Count */}
      {filteredUsers.length > 0 && (
        <p className="text-sm text-gray-600 text-center">
          {filteredUsers.length}জন ব্যবহারকারী দেখাচ্ছে
        </p>
      )}
    </div>
  );
}
