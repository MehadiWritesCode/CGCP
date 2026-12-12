import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const DEPARTMENT_ROLES = [
  "police",
  "urban_local",
  "fire_service",
  "health",
  "education",
] as const;

type DepartmentRole = (typeof DEPARTMENT_ROLES)[number];

function isDepartmentRole(
  role: string | undefined | null,
): role is DepartmentRole {
  return !!role && (DEPARTMENT_ROLES as readonly string[]).includes(role);
}

function getDefaultDashboard(role: string | undefined | null): string {
  if (role === "admin") return "/admin/dashboard";
  if (isDepartmentRole(role)) return "/department/dashboard";
  return "/dashboard";
}

/* ──────────────────────────────────────────────────────────────────────────
 * Signed profile cache cookie
 *
 * The proxy runs on every navigation. Previously each run did an extra
 * `profiles` DB query just to read `role` + `is_profile_complete`.
 * We now cache that pair in a short-lived, HMAC-signed, httpOnly cookie bound
 * to the user id. Only the "profile complete" state is cached (it is stable;
 * caching "incomplete" would cause redirect loops right after completion).
 *
 * Disabled automatically when PROFILE_CACHE_SECRET is not set.
 * ────────────────────────────────────────────────────────────────────────── */
const PROFILE_COOKIE = "cgcp_pc";
const PROFILE_CACHE_TTL_SEC = Math.max(
  30,
  Number(process.env.PROFILE_CACHE_TTL_SECONDS) || 120,
);
const encoder = new TextEncoder();

function toB64Url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromB64Url(str: string): Uint8Array<ArrayBuffer> {
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(b64 + "=".repeat((4 - (b64.length % 4)) % 4));
  const out = new Uint8Array(new ArrayBuffer(bin.length));
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function hmacKey(secret: string, usage: "sign" | "verify") {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    [usage],
  );
}

async function sign(secret: string, payload: string): Promise<string> {
  const key = await hmacKey(secret, "sign");
  const sig = await crypto.subtle.sign("HMAC", key, encoder.encode(payload));
  return toB64Url(new Uint8Array(sig));
}

async function readCachedRole(
  request: NextRequest,
  secret: string | undefined,
  userId: string,
): Promise<{ role: string | null } | null> {
  if (!secret) return null;
  const raw = request.cookies.get(PROFILE_COOKIE)?.value;
  if (!raw) return null;

  const parts = raw.split("|");
  if (parts.length !== 4) return null;
  const [uid, role, exp, sig] = parts;

  if (uid !== userId) return null;
  if (!Number.isFinite(Number(exp)) || Number(exp) < Date.now() / 1000) {
    return null;
  }

  try {
    const key = await hmacKey(secret, "verify");
    const ok = await crypto.subtle.verify(
      "HMAC",
      key,
      fromB64Url(sig),
      encoder.encode(`${uid}|${role}|${exp}`),
    );
    return ok ? { role: role || null } : null;
  } catch {
    return null;
  }
}

async function writeCachedRole(
  response: NextResponse,
  secret: string | undefined,
  userId: string,
  role: string | null,
) {
  if (!secret) return;
  const exp = Math.floor(Date.now() / 1000) + PROFILE_CACHE_TTL_SEC;
  const payload = `${userId}|${role ?? ""}|${exp}`;
  response.cookies.set(PROFILE_COOKIE, `${payload}|${await sign(secret, payload)}`, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: PROFILE_CACHE_TTL_SEC,
  });
}

export async function proxy(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // Redirect helper that keeps any refreshed auth cookies on the redirect response.
  const redirectTo = (pathname: string) => {
    const url = request.nextUrl.clone();
    url.pathname = pathname;
    const res = NextResponse.redirect(url);
    supabaseResponse.cookies.getAll().forEach((c) => res.cookies.set(c));
    return res;
  };

  // getClaims() verifies the JWT locally (JWKS is cached) and refreshes the
  // session when it is about to expire. getUser() would hit Supabase Auth on
  // every single navigation.
  const { data: claimsData } = await supabase.auth.getClaims();
  const userId = claimsData?.claims?.sub ?? null;
  const { pathname } = request.nextUrl;

  const publicPaths = [
    "/",
    "/login",
    "/register",
    "/forgot-password",
    "/reset-password",
    "/public-stats",
    "/auth/callback",
    "/chatbot",
    "/profile/complete",
    "/map",
  ];

  const isPublic = publicPaths.some((p) =>
    p === "/"
      ? pathname === "/"
      : pathname === p || pathname.startsWith(p + "/"),
  );

  if (!userId && !isPublic) {
    // API clients expect JSON, not an HTML redirect to /login.
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }
    return redirectTo("/login");
  }

  let role: string | null = null;
  let isProfileComplete: boolean | null = null;

  if (userId) {
    const secret = process.env.PROFILE_CACHE_SECRET;
    const cached = await readCachedRole(request, secret, userId);

    if (cached) {
      role = cached.role;
      isProfileComplete = true;
    } else {
      try {
        const { data: profile, error } = await supabase
          .from("profiles")
          .select("role, is_profile_complete")
          .eq("id", userId)
          .single();

        if (error) {
          console.error("Profile fetch error:", error);
          if (!isPublic && !pathname.startsWith("/profile/complete")) {
            return redirectTo("/profile/complete");
          }
        } else {
          role = profile?.role ?? null;
          isProfileComplete = profile?.is_profile_complete ?? false;

          if (isProfileComplete) {
            await writeCachedRole(supabaseResponse, secret, userId, role);
          }
        }
      } catch (err) {
        console.error("Profile query error:", err);
        if (!isPublic && !pathname.startsWith("/profile/complete")) {
          return redirectTo("/profile/complete");
        }
      }
    }
  }

  if (userId) {
    if (
      !isProfileComplete &&
      !pathname.startsWith("/profile/complete") &&
      !isPublic
    ) {
      return redirectTo("/profile/complete");
    }
  }

  if (userId && (pathname === "/login" || pathname === "/register")) {
    return redirectTo(getDefaultDashboard(role));
  }

  if (userId && pathname.startsWith("/admin")) {
    if (role !== "admin") {
      return redirectTo(getDefaultDashboard(role));
    }
  }

  if (userId && pathname.startsWith("/department")) {
    if (!isDepartmentRole(role)) {
      return redirectTo(getDefaultDashboard(role));
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
