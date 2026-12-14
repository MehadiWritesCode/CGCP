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
import { verifyTurnstile } from "@/lib/turnstile";
import { redirect } from "next/navigation";
import { getT } from "@/lib/i18n/server";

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
  if (!isHuman) {
    const t = await getT();
    return { error: t("server.captchaFailed") };
  }
  return null;
}
