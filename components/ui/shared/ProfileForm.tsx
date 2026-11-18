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

import { Label } from "@/components/ui/label";
import { ChevronDown, AlertTriangle } from "lucide-react";

// ─── Section Card ──────────────────────────────────────────────────────────

export function Section({
  title,
  badge,
  action,
  children,
}: {
  title: string;
  badge?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="bg-white md:rounded-2xl md:border md:border-gray-100 md:shadow-sm overflow-hidden -mx-4 md:mx-0">
      <div className="px-4 pt-4 pb-3 md:border-b md:border-gray-50 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-semibold text-gray-800">
            {title}
          </span>
          {badge && (
            <span className="text-[11px] text-gray-400 font-normal">
              {badge}
            </span>
          )}
        </div>
        {action}
      </div>
      <div className="px-4 py-3 space-y-3">{children}</div>
    </div>
  );
}

// ─── Field ─────────────────────────────────────────────────────────────────

export function Field({
  label,
  required,
  error,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-[13px] font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
      </Label>
      {children}
      {error && (
        <p className="text-[12px] text-red-500 flex items-center gap-1">
          <AlertTriangle className="w-3 h-3 shrink-0" />
          {error}
        </p>
      )}
      {hint && !error && <p className="text-[12px] text-gray-400">{hint}</p>}
    </div>
  );
}

// ─── Select ────────────────────────────────────────────────────────────────

export function FormSelect({
  placeholder,
  disabled,
  error,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  placeholder: string;
  error?: boolean;
}) {
  return (
    <div className="relative">
      <select
        disabled={disabled}
        className={`w-full h-11 rounded-xl border px-3 pr-9 text-sm bg-white appearance-none transition-all outline-none
          focus:ring-2 focus:ring-green-500 focus:border-transparent
          disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed
          ${error ? "border-red-300 bg-red-50" : "border-gray-200 text-gray-800"}
        `}
        {...props}
      >
        <option value="">{placeholder}</option>
        {children}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
    </div>
  );
}
