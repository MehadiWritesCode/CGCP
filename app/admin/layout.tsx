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

import { Suspense } from "react";
import AdminShell from "@/components/admin/AdminShell";
import AdminUserBadge, {
  AdminUserBadgeSkeleton,
} from "@/components/admin/AdminUserBadge";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AdminShell
      userBadge={
        <Suspense fallback={<AdminUserBadgeSkeleton />}>
          <AdminUserBadge />
        </Suspense>
      }
    >
      {children}
    </AdminShell>
  );
}
