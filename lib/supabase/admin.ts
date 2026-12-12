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

// @/lib/supabase/admin.ts
//
// SERVER ONLY. Uses the service-role key, which BYPASSES Row Level Security.
// Never import this from a "use client" file, and never prefix the env var
// with NEXT_PUBLIC_. Use it only for trusted system work (AI verification,
// duplicate detection) after the caller has already been authenticated.
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { createClient as createSessionClient } from "@/lib/supabase/server";
import type { Database } from "@/types/database.types";

export async function createAdminClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey) {
    // Safe fallback: the normal (less privileged) session client, so the app
    // keeps working until the env var is configured. Fix the env var to get
    // the intended behaviour.
    console.warn(
      "[supabase/admin] SUPABASE_SERVICE_ROLE_KEY missing - falling back to session client",
    );
    return createSessionClient();
  }

  return createSupabaseClient<Database>(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
