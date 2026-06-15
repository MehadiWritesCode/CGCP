# Middleware — Route Guard & Role-Based Redirects

Runs on every request (except static assets) to enforce authentication and role-based access control across the entire CGCP app.

---

## File

```
middleware.ts (or lib/middleware/proxy.ts)
  └── proxy()    # Main middleware function, called from middleware.ts
```

---

## What It Does

Every request passes through this middleware in order:

```
Request comes in
  → Skip if static asset (_next/static, images, favicon, etc.)
  → Refresh Supabase session via cookies
  → Get current user
    → No user + protected route → redirect /auth/login
  → Fetch user's profile (role, is_profile_complete)
  → Logged-in user on /auth/login or /auth/register → redirect away
  → Profile incomplete → redirect /citizen/profile/complete
  → Role-based access check → redirect to correct dashboard if wrong section
  → Allow request through
```

---

## User Roles

| Role              | Type        | Default Dashboard       |
| ----------------- | ----------- | ----------------------- |
| `admin`           | Single role | `/admin/dashboard`      |
| `police`          | Department  | `/department/dashboard` |
| `urban_local`     | Department  | `/department/dashboard` |
| `fire_service`    | Department  | `/department/dashboard` |
| `health`          | Department  | `/department/dashboard` |
| `education`       | Department  | `/department/dashboard` |
| _(anything else)_ | Citizen     | `/citizen/dashboard`    |

Department roles are defined as a `const` array — add new department types there to extend.

---

## Route Rules

### Public routes (no auth required)

```
/
/auth/login
/auth/register
/auth/forgot-password
/auth/reset-password
/public-stats
/chatbot
```

Any path **starting with** these is also public (e.g. `/chatbot/something`).

---

### Rule 1 — Unauthenticated user on a protected route

→ Redirect to `/auth/login`

---

### Rule 2 — Authenticated user visits `/auth/login` or `/auth/register`

Redirects based on state:

| Condition                 | Redirect                    |
| ------------------------- | --------------------------- |
| Profile not complete      | `/citizen/profile/complete` |
| Role is `admin`           | `/admin/dashboard`          |
| Role is a department role | `/department/dashboard`     |
| Citizen (any other role)  | `/citizen/dashboard`        |

---

### Rule 3 — Profile incomplete

If `is_profile_complete` is `false` and the user is not already on `/citizen/profile/complete` or a public path → redirect to `/citizen/profile/complete`.

This gate runs for **all roles** — no one can access the app with an incomplete profile.

---

### Rule 4 — Wrong section for role

| Accessing                                             | Role check                        | If wrong role                       |
| ----------------------------------------------------- | --------------------------------- | ----------------------------------- |
| `/admin/*`                                            | Must be `admin`                   | Redirect to their default dashboard |
| `/department/*`                                       | Must be a department role         | Redirect to their default dashboard |
| `/citizen/*`, `/dashboard`, `/report/*`, `/profile/*` | Must NOT be `admin` or department | Redirect to their default dashboard |

---

## Matcher

```ts
"/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)";
```

Skips all static files and images. Runs on everything else including API routes, so keep that in mind if you add API routes that should be public.

---

## Supabase Session Handling

The middleware uses `@supabase/ssr`'s `createServerClient` with a custom cookie handler that both reads and writes cookies on the response. This is required to keep the Supabase session refreshed on every request — without this, sessions would expire silently.

```ts
// Cookies are read from request AND written back to response
getAll() { return request.cookies.getAll(); }
setAll(cookiesToSet) {
  // Write to request (for this request's context)
  // AND write to supabaseResponse (so browser gets updated cookies)
}
```

> **Important:** `supabaseResponse` is reassigned inside `setAll` — always return the final `supabaseResponse` at the end, never create a new `NextResponse` after this point or the updated session cookies will be lost.

---

## Adding a New Department Role

In `middleware.ts`, add the role name to the `DEPARTMENT_ROLES` array:

```ts
const DEPARTMENT_ROLES = [
  "police",
  "urban_local",
  "fire_service",
  "health",
  "education",
  "your_new_role", // ← add here
] as const;
```

No other changes needed — `isDepartmentRole()` and `getDefaultDashboard()` pick it up automatically.

---

## Adding a New Public Route

Add the path to the `publicPaths` array inside `proxy()`:

```ts
const publicPaths = [
  "/",
  "/auth/login",
  // ...
  "/your-new-public-path", // ← add here
];
```

Prefix matching is used — `/your-new-public-path/anything` will also be public.

---

## Environment Variables

| Variable                        | Description                   |
| ------------------------------- | ----------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`      | Supabase project URL          |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anonymous/public key |

---

## Dependencies

| Package         | Used for                                                 |
| --------------- | -------------------------------------------------------- |
| `@supabase/ssr` | `createServerClient` for edge-compatible Supabase access |
| `next/server`   | `NextRequest`, `NextResponse`                            |
