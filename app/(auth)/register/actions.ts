"use server";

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

import { createClient } from "@/lib/supabase/server";
import disposableDomains from "disposable-email-domains";
import { guardTurnstile, signInWithGoogle } from "../auth.shared";
import { createRegisterSchema } from "@/lib/schemas/auth/register";
import { getT } from "@/lib/i18n/server";

const WHITELISTED_DOMAINS = new Set([
  "gmail.com",
  "yahoo.com",
  "outlook.com",
  "hotmail.com",
  "icloud.com",
]);

const disposableSet = new Set(disposableDomains);

function isDisposableEmail(email: string): boolean {
  const domain = email.split("@")[1]?.toLowerCase().trim();
  if (!domain) return false;
  if (WHITELISTED_DOMAINS.has(domain)) return false;
  return disposableSet.has(domain);
}

export type RegisterActionResult = {
  error?: string;
  fieldError?: {
    full_name?: string;
    email?: string;
    phone?: string;
    password?: string;
    confirm_password?: string;
  };
};

export async function registerWithEmail(
  formData: FormData,
): Promise<RegisterActionResult | never> {
  const t = await getT();

  // Turnstile check via shared guard
  const captchaError = await guardTurnstile(formData);
  if (captchaError) return captchaError;

  const raw = {
    full_name: formData.get("full_name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
    confirm_password: formData.get("confirm_password"),
  };

  const parsed = createRegisterSchema(t).safeParse(raw);
  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    return {
      fieldError: {
        full_name: fieldErrors.full_name?.[0],
        email: fieldErrors.email?.[0],
        phone: fieldErrors.phone?.[0],
        password: fieldErrors.password?.[0],
        confirm_password: fieldErrors.confirm_password?.[0],
      },
    };
  }

  // Disposable email চেক
  if (isDisposableEmail(parsed.data.email)) {
    return {
      fieldError: { email: t("server.disposable") },
    };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.full_name,
        phone: parsed.data.phone,
      },
    },
  });

  if (error) {
    console.error("Supabase signUp error:", error.message, error.status);
    if (error.message.includes("already registered")) {
      return { fieldError: { email: t("server.emailExists") } };
    }
    return { error: error.message };
  }

  return {};
}

// Delegate to shared implementation
export { signInWithGoogle as registerWithGoogle };
