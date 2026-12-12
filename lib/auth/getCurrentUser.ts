import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/**
 * Minimal, verified identity derived from the JWT claims.
 * (No network call to Supabase Auth when asymmetric JWT signing keys are enabled.)
 */
export type AuthUser = {
  id: string;
  email: string | undefined;
  phone: string | undefined;
  /** Google / OAuth profile photo from the JWT's user_metadata (may be absent). */
  avatarUrl: string | null;
};

/**
 * Uses getClaims() instead of getUser():
 *  - getUser()   → always a network round-trip to Supabase Auth
 *  - getClaims() → verifies the JWT locally against the cached JWKS
 *    (falls back to a network call automatically for symmetric-key projects)
 *
 * Wrapped in React cache() so it runs at most once per request.
 */
export const getCurrentUser = cache(async (): Promise<AuthUser | null> => {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;

  if (error || !claims?.sub) return null;

  const meta = (claims.user_metadata ?? {}) as {
    avatar_url?: unknown;
    picture?: unknown;
  };
  const rawAvatar =
    typeof meta.avatar_url === "string"
      ? meta.avatar_url
      : typeof meta.picture === "string"
        ? meta.picture
        : null;
  // Only accept https URLs.
  const avatarUrl = rawAvatar && rawAvatar.startsWith("https://") ? rawAvatar : null;

  return {
    id: claims.sub,
    email: claims.email,
    phone: claims.phone,
    avatarUrl,
  };
});

export const getCurrentProfile = cache(async () => {
  const user = await getCurrentUser();
  if (!user) return null;

  const supabase = await createClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, avatar_url, role")
    .eq("id", user.id)
    .single();

  return { user, profile };
});
