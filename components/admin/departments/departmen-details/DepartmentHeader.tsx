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
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, Edit } from "lucide-react";
import { typeLabels, typeColors } from "@/app/admin/departments/[id]/constants";

interface DepartmentHeaderProps {
  name: string;
  type: string;
  onToggleEdit: () => void;
}

export function DepartmentHeader({
  name,
  type,
  onToggleEdit,
}: DepartmentHeaderProps) {
  return (
    <div className="flex items-center gap-4 mb-8">
      <Link
        href="/admin/departments"
        className="p-2 hover:bg-gray-100 rounded-lg"
      >
        <ChevronLeft className="w-5 h-5" />
      </Link>
      <div className="flex-1">
        <h1 className="text-3xl font-bold text-gray-900">{name}</h1>
        <Badge className={typeColors[type]}>{typeLabels[type]}</Badge>
      </div>
      <button
        onClick={onToggleEdit}
        className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
      >
        <Edit className="w-4 h-4" />
        সম্পাদনা
      </button>
    </div>
  );
}
