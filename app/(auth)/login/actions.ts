// app/(auth)/login/actions.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { loginSchema } from "@/lib/schemas/auth/login";
import { headers } from "next/headers";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// ── Upstash Rate Limiter  ─────────────────────────────────────────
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
  remaining?: number; // ← added
};

// ── Actions ───────────────────────────────────────────────────────────────────
export async function loginWithEmail(
  formData: FormData,
): Promise<LoginActionResult | never> {
  const ip = await getClientIP();
  const { success, remaining } = await ratelimit.limit(ip); // ← destructure remaining

  if (!success) {
    return {
      error:
        "অনেকবার ভুল চেষ্টার কারণে সাময়িকভাবে বন্ধ। ১৫ মিনিট পরে চেষ্টা করুন।",
      blocked: true,
    };
  }

  // Server-side validation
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
      remaining, // ← added
    };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signInWithPassword({
    email: parsed.data.email,
    password: parsed.data.password,
  });

  if (error) {
    return {
      fieldError: {
        password: "ইমেইল বা পাসওয়ার্ড সঠিক নয়",
      },
      remaining, // ← added
    };
  }

  redirect("/dashboard");
}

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

export async function logout(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
