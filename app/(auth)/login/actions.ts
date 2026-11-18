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
import { redirect } from "next/navigation";
import { loginSchema } from "@/lib/schemas/auth/login";
import { headers } from "next/headers";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { guardTurnstile, signInWithGoogle } from "../auth.shared";

const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(5, "15 m"),
  prefix: "login_attempt",
});

async function getClientIP(): Promise<string> {
  const headersList = await headers();
  return (
    headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    headersList.get("x-real-ip") ??
    "anonymous"
  );
}

export type LoginActionResult = {
  error?: string;
  fieldError?: { email?: string; password?: string };
  blocked?: boolean;
  remaining?: number;
};

async function getUserDashboardPath(userId: string): Promise<string> {
  const supabase = await createClient();
  try {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("role, is_profile_complete")
      .eq("id", userId)
      .single();

    if (error || !profile) return "/profile/complete";
    if (!profile.is_profile_complete) return "/profile/complete";

    const departmentRoles = [
      "police",
      "urban_local",
      "fire_service",
      "health",
      "education",
    ];
    if (profile.role === "admin") return "/admin/dashboard";
    if (departmentRoles.includes(profile.role)) return "/department/dashboard";
    return "/dashboard";
  } catch {
    return "/profile/complete";
  }
}

export async function loginWithEmail(
  formData: FormData,
): Promise<LoginActionResult | never> {
  try {
    // Turnstile check via shared guard
    const captchaError = await guardTurnstile(formData);
    if (captchaError) return captchaError;

    const ip = await getClientIP();

    // Rate limit: fail-open if Redis is down/misconfigured, don't crash login
    let remaining: number | undefined;
    try {
      const result = await ratelimit.limit(ip);
      if (!result.success) {
        return {
          error:
            "অনেকবার ভুল চেষ্টার কারণে সাময়িকভাবে বন্ধ। ১৫ মিনিট পরে চেষ্টা করুন।",
          blocked: true,
        };
      }
      remaining = result.remaining;
    } catch (rateLimitErr) {
      console.error("Rate limit check failed:", rateLimitErr);
      // proceed without blocking login on infra failure
    }

    const raw = {
      email: formData.get("email"),
      password: formData.get("password"),
      rememberMe: formData.get("rememberMe") === "on",
    };

    const parsed = loginSchema.safeParse(raw);
    if (!parsed.success) {
      const fieldErrors = parsed.error.flatten().fieldErrors;
      return {
        fieldError: {
          email: fieldErrors.email?.[0],
          password: fieldErrors.password?.[0],
        },
        remaining,
      };
    }

    const supabase = await createClient();
    const { data, error } = await supabase.auth.signInWithPassword({
      email: parsed.data.email,
      password: parsed.data.password,
    });

    if (error) {
      console.error("Supabase signIn error:", error.message, error.status);
      return {
        fieldError: { password: "ইমেইল বা পাসওয়ার্ড সঠিক নয়" },
        remaining,
      };
    }

    if (!data.user?.id) {
      return { error: "লগইন ব্যর্থ হয়েছে, আবার চেষ্টা করুন।" };
    }

    let dashboardPath = "/dashboard";
    try {
      dashboardPath = await getUserDashboardPath(data.user.id);
    } catch (pathErr) {
      console.error("getUserDashboardPath failed:", pathErr);
      // fallback already set to /dashboard
    }

    redirect(dashboardPath);
  } catch (err) {
    // redirect() throws internally in Next.js — must rethrow, not swallow
    if (
      err &&
      typeof err === "object" &&
      "digest" in err &&
      typeof (err as { digest?: string }).digest === "string" &&
      (err as { digest: string }).digest.startsWith("NEXT_REDIRECT")
    ) {
      throw err;
    }
    console.error("Unexpected error in loginWithEmail:", err);
    return { error: "একটি অপ্রত্যাশিত সমস্যা হয়েছে। আবার চেষ্টা করুন।" };
  }
}

// Delegate to shared implementation
export { signInWithGoogle as loginWithGoogle };

export async function logout(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
