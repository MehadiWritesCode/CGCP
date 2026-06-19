"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { loginSchema } from "@/lib/schemas/auth/login";
import { headers } from "next/headers";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { verifyTurnstile } from "@/lib/turnstile";

// ── Upstash Rate Limiter ──────────────────────────────────────────────────────
const ratelimit = new Ratelimit({
  redis: Redis.fromEnv(),
  limiter: Ratelimit.slidingWindow(5, "15 m"),
  prefix: "login_attempt",
});

// ── IP Helper ─────────────────────────────────────────────────────────────────
async function getClientIP(): Promise<string> {
  const headersList = await headers();
  return (
    headersList.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    headersList.get("x-real-ip") ??
    "anonymous"
  );
}

// ── Types ─────────────────────────────────────────────────────────────────────
export type LoginActionResult = {
  error?: string;
  fieldError?: { email?: string; password?: string };
  blocked?: boolean;
  remaining?: number;
};

// ── Helper: Get User's Correct Dashboard ──────────────────────────────────────
async function getUserDashboardPath(userId: string): Promise<string> {
  const supabase = await createClient();

  try {
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("role, is_profile_complete")
      .eq("id", userId)
      .single();

    if (error || !profile) {
      console.error("Profile fetch error:", error);
      return "/profile/complete";
    }

    if (!profile.is_profile_complete) {
      return "/profile/complete";
    }

    const role = profile.role;
    const departmentRoles = [
      "police",
      "urban_local",
      "fire_service",
      "health",
      "education",
    ];

    if (role === "admin") {
      return "/admin/dashboard";
    } else if (departmentRoles.includes(role)) {
      return "/department/dashboard";
    } else {
      return "/dashboard";
    }
  } catch (err) {
    console.error("Error getting user dashboard path:", err);
    return "/profile/complete";
  }
}

// ── Login Action ──────────────────────────────────────────────────────────────
export async function loginWithEmail(
  formData: FormData,
): Promise<LoginActionResult | never> {
  // ── Turnstile Captcha Verify ──
  const turnstileToken = formData.get("cf-turnstile-response") as string | null;
  const isHuman = await verifyTurnstile(turnstileToken);

  if (!isHuman) {
    return { error: "ক্যাপচা যাচাই ব্যর্থ হয়েছে। আবার চেষ্টা করুন।" };
  }

  // ── Rate Limiting ──
  const ip = await getClientIP();
  const { success, remaining } = await ratelimit.limit(ip);

  if (!success) {
    return {
      error:
        "অনেকবার ভুল চেষ্টার কারণে সাময়িকভাবে বন্ধ। ১৫ মিনিট পরে চেষ্টা করুন।",
      blocked: true,
    };
  }

  // ── Server-side Validation ──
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

  // ── Supabase Auth ──
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return {
      fieldError: {
        password: "ইমেইল বা পাসওয়ার্ড সঠিক নয়",
      },
      remaining,
    };
  }

  if (data.user?.id) {
    const dashboardPath = await getUserDashboardPath(data.user.id);
    redirect(dashboardPath);
  }

  redirect("/dashboard");
}

// ── Google Login ──────────────────────────────────────────────────────────────
export async function loginWithGoogle(): Promise<LoginActionResult | never> {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    },
  });

  if (error) return { error: error.message };
  if (data.url) redirect(data.url);
  return { error: "Google লগইন শুরু করা যায়নি" };
}

// ── Logout ────────────────────────────────────────────────────────────────────
export async function logout(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
