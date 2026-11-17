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

  if (!user && !isPublic) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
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

      if (error) {
        console.error("Profile fetch error:", error);
        if (!isPublic && !pathname.startsWith("/profile/complete")) {
          const url = request.nextUrl.clone();
          url.pathname = "/profile/complete";
          return NextResponse.redirect(url);
        }
      } else {
        role = profile?.role ?? null;
        isProfileComplete = profile?.is_profile_complete ?? false;
      }
    } catch (err) {
      console.error("Profile query error:", err);
      if (!isPublic && !pathname.startsWith("/profile/complete")) {
        const url = request.nextUrl.clone();
        url.pathname = "/profile/complete";
        return NextResponse.redirect(url);
      }
    }
  }

  if (user) {
    if (
      !isProfileComplete &&
      !pathname.startsWith("/profile/complete") &&
      !isPublic
    ) {
      const url = request.nextUrl.clone();
      url.pathname = "/profile/complete";
      return NextResponse.redirect(url);
    }
  }

  if (user && (pathname === "/login" || pathname === "/register")) {
    const url = request.nextUrl.clone();
    url.pathname = getDefaultDashboard(role);
    return NextResponse.redirect(url);
  }

  if (user && pathname.startsWith("/admin")) {
    if (role !== "admin") {
      const url = request.nextUrl.clone();
      url.pathname = getDefaultDashboard(role);
      return NextResponse.redirect(url);
    }
  }

  if (user && pathname.startsWith("/department")) {
    if (!isDepartmentRole(role)) {
      const url = request.nextUrl.clone();
      url.pathname = getDefaultDashboard(role);
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|manifest.webmanifest|sw.js|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
