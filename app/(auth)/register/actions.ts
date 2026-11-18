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
import { z } from "zod";
import disposableDomains from "disposable-email-domains";
import { guardTurnstile, signInWithGoogle } from "../auth.shared";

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

const registerSchema = z
  .object({
    full_name: z.string().min(2, "নাম কমপক্ষে ২ অক্ষরের হতে হবে").max(100),
    email: z.string().email("সঠিক ইমেইল দিন"),
    phone: z
      .string()
      .regex(/^(\+880|880|0)?1[3-9]\d{8}$/, "সঠিক বাংলাদেশি নম্বর দিন"),
    password: z.string().min(6, "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে"),
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: "পাসওয়ার্ড মিলছে না",
    path: ["confirm_password"],
  });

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

  const parsed = registerSchema.safeParse(raw);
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
      fieldError: { email: "অস্থায়ী বা ডিসপোজেবল ইমেইল ব্যবহার করা যাবে না" },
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
      return { fieldError: { email: "এই ইমেইলে আগেই অ্যাকাউন্ট আছে" } };
    }
    return { error: error.message };
  }

  return {};
}

// Delegate to shared implementation
export { signInWithGoogle as registerWithGoogle };
