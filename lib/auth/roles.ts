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

// @/lib/auth/roles.ts
//
// Single source of truth for role -> landing page. Used by proxy.ts,
// the OAuth callback and the login action. Pure functions only (no Node or
// Next-server imports) so it is safe to import from the proxy runtime too.

export const DEPARTMENT_ROLES = [
  "police",
  "urban_local",
  "fire_service",
  "health",
  "education",
] as const;

export type DepartmentRole = (typeof DEPARTMENT_ROLES)[number];

export function isDepartmentRole(
  role: string | undefined | null,
): role is DepartmentRole {
  return !!role && (DEPARTMENT_ROLES as readonly string[]).includes(role);
}

/** Where a signed-in user with this role lands by default. */
export function getDashboardPath(role: string | undefined | null): string {
  if (role === "admin") return "/admin/dashboard";
  if (isDepartmentRole(role)) return "/department/dashboard";
  return "/dashboard";
}
