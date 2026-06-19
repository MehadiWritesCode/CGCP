"use server";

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
  // Turnstile check via shared guard
  const captchaError = await guardTurnstile(formData);
  if (captchaError) return captchaError;

  const ip = await getClientIP();
  const { success, remaining } = await ratelimit.limit(ip);
  if (!success) {
    return {
      error:
        "অনেকবার ভুল চেষ্টার কারণে সাময়িকভাবে বন্ধ। ১৫ মিনিট পরে চেষ্টা করুন।",
      blocked: true,
    };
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

  if (error)
    return {
      fieldError: { password: "ইমেইল বা পাসওয়ার্ড সঠিক নয়" },
      remaining,
    };

  if (data.user?.id) {
    const dashboardPath = await getUserDashboardPath(data.user.id);
    redirect(dashboardPath);
  }

  redirect("/dashboard");
}

// Delegate to shared implementation
export { signInWithGoogle as loginWithGoogle };

export async function logout(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
