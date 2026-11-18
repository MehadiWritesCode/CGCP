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

import type { Database } from "@/types/database.types";

type DepartmentRow = Database["public"]["Tables"]["departments"]["Row"];

type EditableDepartmentFields = Pick<
  DepartmentRow,
  | "name"
  | "address"
  | "division"
  | "district"
  | "head_name"
  | "head_email"
  | "head_phone"
>;

export type DepartmentEditData = {
  [K in keyof EditableDepartmentFields]: NonNullable<
    EditableDepartmentFields[K]
  >;
};

export type MessageState = {
  type: "success" | "error";
  text: string;
} | null;
