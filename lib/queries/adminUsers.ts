import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

export type UserRole = Database["public"]["Enums"]["user_role"];

export const USERS_PAGE_SIZE = 20;

export const ALL_ROLES: UserRole[] = [
  "citizen",
  "police",
  "urban_local",
  "fire_service",
  "health",
  "education",
  "admin",
];

export function isUserRole(value: string | undefined): value is UserRole {
  return !!value && (ALL_ROLES as string[]).includes(value);
}

export type AdminUserRow = {
  id: string;
  full_name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
  department: { id: string; name: string } | null;
};

export async function listUsers({
  role,
  q,
  page,
}: {
  role?: UserRole;
  q: string;
  page: number;
}): Promise<{ users: AdminUserRow[]; total: number }> {
  const supabase = await createClient();
  const from = (page - 1) * USERS_PAGE_SIZE;
  const to = from + USERS_PAGE_SIZE - 1;

  let query = supabase
    .from("profiles")
    .select(
      "id, full_name, email, role, is_active, created_at, department_id",
      {
        count: "exact",
      },
    )
    .order("created_at", { ascending: false })
    .range(from, to);

  if (role) query = query.eq("role", role);

  const term = q.replace(/[,()%*\\]/g, " ").trim();
  if (term) {
    query = query.or(`full_name.ilike.%${term}%,email.ilike.%${term}%`);
  }

  const { data, count, error } = await query;

  if (error) {
    console.error("listUsers error:", error.message);
    return { users: [], total: 0 };
  }

  const rows = data ?? [];
  const deptIds = [
    ...new Set(rows.map((u) => u.department_id).filter(Boolean)),
  ] as string[];

  const deptMap = new Map<string, { id: string; name: string }>();
  if (deptIds.length > 0) {
    const { data: depts } = await supabase
      .from("departments")
      .select("id, name")
      .in("id", deptIds);
    depts?.forEach((d) => deptMap.set(d.id, d));
  }

  return {
    total: count ?? 0,
    users: rows.map((u) => ({
      id: u.id,
      full_name: u.full_name,
      email: u.email,
      role: u.role,
      is_active: u.is_active,
      created_at: u.created_at,
      department: u.department_id
        ? (deptMap.get(u.department_id) ?? null)
        : null,
    })),
  };
}

export async function getRoleCounts(): Promise<Record<string, number>> {
  const supabase = await createClient();

  const results = await Promise.all(
    ALL_ROLES.map((role) =>
      supabase
        .from("profiles")
        .select("id", { count: "exact", head: true })
        .eq("role", role),
    ),
  );

  const counts: Record<string, number> = {};
  ALL_ROLES.forEach((role, i) => {
    counts[role] = results[i].count ?? 0;
  });
  return counts;
}
