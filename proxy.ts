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
  return "/citizen/dashboard";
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

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const { pathname } = request.nextUrl;

  const publicPaths = [
    "/",
    "/auth/login",
    "/auth/register",
    "/auth/forgot-password",
    "/auth/reset-password",
    "/public-stats",
    "/chatbot",
  ];

  const isPublic = publicPaths.some(
    (p) => pathname === p || pathname.startsWith(p),
  );

  if (!user && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    return NextResponse.redirect(url);
  }

  let role: string | null = null;
  let isProfileComplete: boolean | null = null;

  if (user) {
    try {
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("role, is_profile_complete")
        .eq("id", user.id)
        .single();

      // ✅ Error handling
      if (error) {
        console.error("Profile fetch error:", error);
        // যদি profile load না হয়, তাহলে login page এ যাও
        if (!isPublic && !pathname.startsWith("/citizen/profile/complete")) {
          const url = request.nextUrl.clone();
          url.pathname = "/auth/login";
          return NextResponse.redirect(url);
        }
      } else {
        role = profile?.role ?? null;
        isProfileComplete = profile?.is_profile_complete ?? false;
      }
    } catch (err) {
      console.error("Profile query error:", err);
      const url = request.nextUrl.clone();
      url.pathname = "/auth/login";
      return NextResponse.redirect(url);
    }
  }

  // ── Profile Complete Check (সবার আগে) ────────────────────────────
  if (user) {
    if (
      !isProfileComplete &&
      !pathname.startsWith("/citizen/profile/complete") &&
      !isPublic
    ) {
      const url = request.nextUrl.clone();
      url.pathname = "/citizen/profile/complete";
      return NextResponse.redirect(url);
    }
  }

  // ── Auth Page Redirect (logged-in user আর login page এ যেতে পারবে না) ────────────────────────────
  if (user && (pathname === "/auth/login" || pathname === "/auth/register")) {
    const url = request.nextUrl.clone();
    url.pathname = getDefaultDashboard(role);
    return NextResponse.redirect(url);
  }

  // ── Admin-only Pages ────────────────────────────
  if (user && pathname.startsWith("/admin")) {
    if (role !== "admin") {
      const url = request.nextUrl.clone();
      url.pathname = getDefaultDashboard(role);
      return NextResponse.redirect(url);
    }
  }

  // ── Department-only Pages ────────────────────────────
  if (user && pathname.startsWith("/department")) {
    if (!isDepartmentRole(role)) {
      const url = request.nextUrl.clone();
      url.pathname = getDefaultDashboard(role);
      return NextResponse.redirect(url);
    }
  }

  // ── Citizen Pages (Admin/Department users কে redirect করো) ────────────────────────────
  if (
    user &&
    (pathname.startsWith("/citizen") ||
      pathname.startsWith("/report") ||
      pathname.startsWith("/profile"))
  ) {
    if (role === "admin") {
      const url = request.nextUrl.clone();
      url.pathname = "/admin/dashboard";
      return NextResponse.redirect(url);
    }

    if (isDepartmentRole(role)) {
      const url = request.nextUrl.clone();
      url.pathname = "/department/dashboard";
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
