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

// lib/schemas/auth/login.ts
import { z } from "zod";
import type { Translator } from "@/lib/i18n/translate";

// Factory: pass the translator so validation messages follow the language.
//   client: createLoginSchema(useT())      server: createLoginSchema(await getT())
export function createLoginSchema(t: Translator) {
  return z.object({
    email: z.string().email(t("v.email")),
    password: z.string().min(6, t("v.passwordMin")),
    rememberMe: z.boolean().default(false),
  });
}

export type LoginFormData = z.infer<ReturnType<typeof createLoginSchema>>;
