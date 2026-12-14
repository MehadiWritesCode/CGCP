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

import {
  Building2,
  Flame,
  HeartPulse,
  Shield,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { tOr, type Translator } from "@/lib/i18n/translate";

const TYPE_ICON: Record<string, LucideIcon> = {
  police: Shield,
  urban_local: Building2,
  fire_service: Flame,
  health: HeartPulse,
};

const TYPE_STYLE: Record<string, string> = {
  police: "bg-blue-100 text-blue-700",
  urban_local: "bg-emerald-100 text-emerald-700",
  fire_service: "bg-orange-100 text-orange-700",
  health: "bg-rose-100 text-rose-700",
};

export function departmentTypeLabel(t: Translator, type: string): string {
  return tOr(t, `chat.dtype.${type}`, type.replace(/_/g, " "));
}

interface DepartmentAvatarProps {
  /** Department type, e.g. "police". Falls back to the first letter of the name. */
  type?: string | null;
  name: string;
  className?: string;
}

export function DepartmentAvatar({ type, name, className }: DepartmentAvatarProps) {
  const Icon = type ? TYPE_ICON[type] : undefined;
  const style = (type && TYPE_STYLE[type]) || "bg-emerald-100 text-emerald-700";

  return (
    <div
      className={cn(
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-semibold",
        style,
        className,
      )}
    >
      {Icon ? (
        <Icon className="h-[45%] w-[45%]" aria-hidden="true" />
      ) : (
        <span aria-hidden="true">{Array.from(name.trim())[0] ?? "?"}</span>
      )}
    </div>
  );
}
