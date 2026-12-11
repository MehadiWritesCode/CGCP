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

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Phone, Mail, UserCheck, AlertCircle } from "lucide-react";
import { format } from "date-fns";
import { bn } from "date-fns/locale";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";

async function getTeamMembers() {
  const cookieStore = await cookies();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value, options }) => {
            cookieStore.set(name, value, options);
          });
        },
      },
    },
  );

  const user = await getCurrentUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("department_id, role")
    .eq("id", user.id)
    .single();

  if (!profile?.department_id) return null;

  // Get department info
  const { data: department } = await supabase
    .from("departments")
    .select("id, name, type, head_name, head_phone, head_email")
    .eq("id", profile.department_id)
    .single();

  // Get all team members
  const { data: members } = await supabase
    .from("profiles")
    .select(
      "id, full_name, email, phone, role, is_active, created_at, designation, last_seen_at",
    )
    .eq("department_id", profile.department_id)
    .order("full_name");

  return {
    department,
    members: members || [],
    currentUserId: user.id,
  };
}

const roleLabels: Record<string, string> = {
  police: "পুলিশ কর্মকর্তা",
  urban_local: "নগর কর্মকর্তা",
  fire_service: "অগ্নি কর্মকর্তা",
  health: "স্বাস্থ্য কর্মকর্তা",
  education: "শিক্ষা কর্মকর্তা",
};

export default async function TeamPage() {
  const data = await getTeamMembers();

  if (!data) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900">
          বিভাগ তথ্য পাওয়া যায়নি
        </h3>
        <p className="text-gray-600 mt-2">প্রশাসকের সাথে যোগাযোগ করুন।</p>
      </div>
    );
  }

  const { department, members, currentUserId } = data;
  const activeMembers = members.filter((m) => m.is_active);
  const inactiveMembers = members.filter((m) => !m.is_active);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">দল</h1>
        <p className="text-gray-600 mt-2">
          {department?.name} • মোট {members.length}জন সদস্য
        </p>
      </div>

      {/* Department Head */}
      {department?.head_name && (
        <Card className="border-green-200 bg-green-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-green-800">
              <UserCheck className="w-5 h-5" />
              বিভাগ প্রধান
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-green-600 rounded-full flex items-center justify-center">
                <span className="text-white font-bold text-xl">
                  {department.head_name.charAt(0)}
                </span>
              </div>
              <div>
                <p className="text-lg font-semibold text-gray-900">
                  {department.head_name}
                </p>
                <div className="flex items-center gap-4 mt-1">
                  {department.head_phone && (
                    <a
                      href={`tel:${department.head_phone}`}
                      className="flex items-center gap-1 text-sm text-green-700 hover:text-green-800"
                    >
                      <Phone className="w-3 h-3" />
                      {department.head_phone}
                    </a>
                  )}
                  {department.head_email && (
                    <a
                      href={`mailto:${department.head_email}`}
                      className="flex items-center gap-1 text-sm text-green-700 hover:text-green-800"
                    >
                      <Mail className="w-3 h-3" />
                      {department.head_email}
                    </a>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-center">
          <p className="text-3xl font-bold text-gray-900">{members.length}</p>
          <p className="text-sm text-gray-600 mt-1">মোট সদস্য</p>
        </div>
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg text-center">
          <p className="text-3xl font-bold text-gray-900">
            {activeMembers.length}
          </p>
          <p className="text-sm text-gray-600 mt-1">সক্রিয়</p>
        </div>
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-center">
          <p className="text-3xl font-bold text-gray-900">
            {inactiveMembers.length}
          </p>
          <p className="text-sm text-gray-600 mt-1">নিষ্ক্রিয়</p>
        </div>
      </div>

      {/* Active Members */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-green-600" />
            সক্রিয় সদস্য ({activeMembers.length}জন)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {activeMembers.length === 0 ? (
            <p className="text-center text-gray-600 py-8">
              কোনো সক্রিয় সদস্য নেই
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeMembers.map((member) => (
                <div
                  key={member.id}
                  className={`flex items-center gap-4 p-4 rounded-lg border transition-colors ${
                    member.id === currentUserId
                      ? "bg-green-50 border-green-300"
                      : "bg-gray-50 border-gray-200"
                  }`}
                >
                  {/* Avatar */}
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                    <span className="text-green-700 font-bold">
                      {member.full_name?.charAt(0) || "U"}
                    </span>
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-medium text-gray-900 truncate">
                        {member.full_name}
                      </p>
                      {member.id === currentUserId && (
                        <span className="text-xs bg-green-600 text-white px-2 py-0.5 rounded-full">
                          আপনি
                        </span>
                      )}
                    </div>

                    {member.designation && (
                      <p className="text-sm text-gray-600">
                        {member.designation}
                      </p>
                    )}

                    <div className="flex items-center gap-3 mt-1">
                      {member.phone && (
                        <a
                          href={`tel:${member.phone}`}
                          className="flex items-center gap-1 text-xs text-green-600 hover:text-green-700"
                        >
                          <Phone className="w-3 h-3" />
                          {member.phone}
                        </a>
                      )}
                      <a
                        href={`mailto:${member.email}`}
                        className="flex items-center gap-1 text-xs text-green-600 hover:text-green-700 truncate"
                      >
                        <Mail className="w-3 h-3" />
                        <span className="truncate">{member.email}</span>
                      </a>
                    </div>

                    <p className="text-xs text-gray-400 mt-1">
                      যোগ দিয়েছেন:{" "}
                      {format(new Date(member.created_at), "dd MMM yyyy", {
                        locale: bn,
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Inactive Members */}
      {inactiveMembers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-500">
              <Users className="w-5 h-5" />
              নিষ্ক্রিয় সদস্য ({inactiveMembers.length}জন)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {inactiveMembers.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border border-gray-200 opacity-60"
                >
                  <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                    <span className="text-gray-500 font-bold text-sm">
                      {member.full_name?.charAt(0) || "U"}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-700 truncate">
                      {member.full_name}
                    </p>
                    <p className="text-xs text-gray-500 truncate">
                      {member.email}
                    </p>
                  </div>
                  <Badge className="bg-red-100 text-red-800 text-xs">
                    নিষ্ক্রিয়
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
