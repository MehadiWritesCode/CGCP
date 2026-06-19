"use server";

import { createClient } from "@/lib/supabase/server";
import { verifyTurnstile } from "@/lib/turnstile";
import { redirect } from "next/navigation";

// ── Shared Google OAuth ───────────────────────────────────────────
// Used by both login and register — identical flow
export async function signInWithGoogle(): Promise<{ error?: string } | never> {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    },
  });

  if (error) return { error: error.message };
  if (data.url) redirect(data.url);
  return { error: "Google sign-in could not be initiated" };
}

// ── Shared Turnstile Guard ────────────────────────────────────────
// Extracts and verifies captcha token from FormData
export async function guardTurnstile(
  formData: FormData,
): Promise<{ error: string } | null> {
  const token = formData.get("cf-turnstile-response") as string | null;
  const isHuman = await verifyTurnstile(token);
  if (!isHuman)
    return { error: "ক্যাপচা যাচাই ব্যর্থ হয়েছে। আবার চেষ্টা করুন।" };
  return null;
}
