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

export interface Department {
  id: string;
  name: string;
  type: string;
}

export interface Complaint {
  id: string;
  subject: string;
  body: string;
  status: string;
  created_at: string;
  against_dept_id: string | null;
}

export interface Report {
  id: string;
  title: string;
}

export const statusConfig: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  submitted: { label: "জমা হয়েছে", color: "text-blue-700", bg: "bg-blue-100" },
  under_review: {
    label: "পর্যালোচনাধীন",
    color: "text-yellow-700",
    bg: "bg-yellow-100",
  },
  resolved: {
    label: "সমাধান হয়েছে",
    color: "text-green-700",
    bg: "bg-green-100",
  },
  rejected: {
    label: "প্রত্যাখ্যাত",
    color: "text-red-700",
    bg: "bg-red-100",
  },
};
