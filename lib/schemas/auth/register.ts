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

import { z } from "zod";
import type { Translator } from "@/lib/i18n/translate";

// One schema for both RegisterForm (client) and registerWithEmail (server action).
export function createRegisterSchema(t: Translator) {
  return z
    .object({
      full_name: z.string().min(2, t("v.nameMin")).max(100),
      email: z.string().email(t("v.email")),
      phone: z.string().regex(/^(\+880|880|0)?1[3-9]\d{8}$/, t("v.phone")),
      password: z.string().min(6, t("v.passwordMin")),
      confirm_password: z.string(),
    })
    .refine((d) => d.password === d.confirm_password, {
      message: t("v.passwordMismatch"),
      path: ["confirm_password"],
    });
}

export type RegisterFormData = z.infer<ReturnType<typeof createRegisterSchema>>;
