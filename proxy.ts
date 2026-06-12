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

  // Public routes (no login needed)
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

  // If no user and not public route → redirect to login
  if (!user && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/login";
    return NextResponse.redirect(url);
  }

  // If user is on login/register page → redirect based on role
  if (user && (pathname === "/auth/login" || pathname === "/auth/register")) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_profile_complete")
      .eq("id", user.id)
      .single();

    const role = profile?.role;
    const isProfileComplete = profile?.is_profile_complete;

    const url = request.nextUrl.clone();

    if (!isProfileComplete) {
      url.pathname = "/citizen/profile/complete";
    } else if (role === "admin") {
      url.pathname = "/admin/dashboard";
    } else if (isDepartmentRole(role)) {
      url.pathname = "/department/dashboard";
    } else {
      url.pathname = "/citizen/dashboard";
    }

    return NextResponse.redirect(url);
  }

  // If user exists and visiting protected routes → check role-based access
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role, is_profile_complete")
      .eq("id", user.id)
      .single();

    const role = profile?.role;
    const isProfileComplete = profile?.is_profile_complete;

    // If profile not complete → redirect to profile completion
    // BUT: skip this check for public routes (like home page)
    if (
      !isProfileComplete &&
      !pathname.startsWith("/citizen/profile/complete") &&
      !isPublic // ← NEW: Don't redirect on public routes
    ) {
      const url = request.nextUrl.clone();
      url.pathname = "/citizen/profile/complete";
      return NextResponse.redirect(url);
    }

    // Protect admin routes
    if (pathname.startsWith("/admin")) {
      if (role !== "admin") {
        const url = request.nextUrl.clone();
        url.pathname = getDefaultDashboard(role);
        return NextResponse.redirect(url);
      }
    }

    // Protect department routes
    if (pathname.startsWith("/department")) {
      if (!isDepartmentRole(role)) {
        const url = request.nextUrl.clone();
        url.pathname = getDefaultDashboard(role);
        return NextResponse.redirect(url);
      }
    }

    // Protect citizen routes
    if (
      pathname.startsWith("/citizen") ||
      pathname === "/dashboard" ||
      pathname.startsWith("/report") ||
      pathname.startsWith("/profile")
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
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
