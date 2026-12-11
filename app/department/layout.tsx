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
import DepartmentShell from "@/components/department/DepartmentShell";
import DepartmentUserBadge, {
  DepartmentUserBadgeSkeleton,
} from "@/components/department/DepartmentUserBadge";

export default function DepartmentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DepartmentShell
      userBadge={
        <Suspense fallback={<DepartmentUserBadgeSkeleton />}>
          <DepartmentUserBadge />
        </Suspense>
      }
    >
      {children}
    </DepartmentShell>
  );
}
