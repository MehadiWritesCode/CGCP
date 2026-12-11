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

import Link from "next/link";
import { format } from "date-fns";
import { bn } from "date-fns/locale";
import { Users, Eye, ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import UserSearch from "@/components/admin/users/UserSearch";
import {
  getRoleCounts,
  isUserRole,
  listUsers,
  USERS_PAGE_SIZE,
} from "@/lib/queries/adminUsers";
import { roleColors, roleLabels, statCards } from "./constants";

type SearchParams = Promise<{
  role?: string;
  q?: string;
  page?: string;
}>;

function buildHref(params: { role?: string; q?: string; page?: number }) {
  const sp = new URLSearchParams();
  if (params.role) sp.set("role", params.role);
  if (params.q) sp.set("q", params.q);
  if (params.page && params.page > 1) sp.set("page", String(params.page));
  const qs = sp.toString();
  return qs ? `/admin/users?${qs}` : "/admin/users";
}

export default async function UsersPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const sp = await searchParams;
  const role = isUserRole(sp.role) ? sp.role : undefined;
  const q = (sp.q ?? "").trim();
  const page = Math.max(1, parseInt(sp.page ?? "1", 10) || 1);

  const [{ users, total }, roleCounts] = await Promise.all([
    listUsers({ role, q, page }),
    getRoleCounts(),
  ]);

  const allCount = Object.values(roleCounts).reduce((a, b) => a + b, 0);
  const totalPages = Math.max(1, Math.ceil(total / USERS_PAGE_SIZE));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">
          ব্যবহারকারী পরিচালনা
        </h1>
        <p className="text-gray-600 mt-2">মোট {allCount}জন ব্যবহারকারী</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {statCards.map((item) => (
          <Link
            key={item.role}
            href={buildHref({
              role: role === item.role ? undefined : item.role,
              q,
            })}
            className={`p-3 rounded-lg border ${item.color} text-center ${
              role === item.role ? "ring-2 ring-green-500" : ""
            }`}
          >
            <p className="text-2xl font-bold text-gray-900">
              {roleCounts[item.role] || 0}
            </p>
            <p className="text-xs text-gray-600 mt-1">{item.label}</p>
          </Link>
        ))}
      </div>

      {/* Filter + Search */}
      <div className="flex flex-col md:flex-row gap-3">
        <div className="flex flex-wrap gap-2">
          <Link
            href={buildHref({ q })}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              !role
                ? "bg-green-600 text-white"
                : "bg-gray-100 text-gray-700 hover:bg-gray-200"
            }`}
          >
            সব ({allCount})
          </Link>
          {Object.entries(roleLabels).map(([r, label]) => (
            <Link
              key={r}
              href={buildHref({ role: role === r ? undefined : r, q })}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                role === r
                  ? "bg-green-600 text-white"
                  : "bg-gray-100 text-gray-700 hover:bg-gray-200"
              }`}
            >
              {label} ({roleCounts[r] || 0})
            </Link>
          ))}
        </div>

        <UserSearch defaultValue={q} />
      </div>

      {/* Users List */}
      <div className="space-y-3">
        {users.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
            <Users className="w-12 h-12 mx-auto text-gray-300 mb-4" />
            <p className="text-gray-600">কোনো ব্যবহারকারী পাওয়া যায়নি</p>
          </div>
        ) : (
          users.map((user) => (
            <Card key={user.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-center justify-between gap-4">
                  {/* Left: User Info */}
                  <div className="flex items-center gap-3 flex-1 min-w-0">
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

      {/* Pagination */}
      {total > 0 && (
        <div className="flex items-center justify-between gap-3">
          <p className="text-sm text-gray-600">
            মোট {total}জনের মধ্যে {(page - 1) * USERS_PAGE_SIZE + 1}–
            {Math.min(page * USERS_PAGE_SIZE, total)} দেখাচ্ছে
          </p>

          {totalPages > 1 && (
            <div className="flex items-center gap-2">
              {page > 1 ? (
                <Link
                  href={buildHref({ role, q, page: page - 1 })}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 text-sm"
                >
                  <ChevronLeft className="w-4 h-4" />
                  আগের
                </Link>
              ) : null}
              <span className="text-sm text-gray-600">
                {page} / {totalPages}
              </span>
              {page < totalPages ? (
                <Link
                  href={buildHref({ role, q, page: page + 1 })}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 text-sm"
                >
                  পরের
                  <ChevronRight className="w-4 h-4" />
                </Link>
              ) : null}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
