# Registration Module

Handles new user sign-up for CGCP via **email/password** or **Google OAuth**, with Bengali-language validation and Supabase Auth.

---

## Files

```
app/(auth)/register/
├── page.tsx                  # Register page — wraps RegisterForm in a Card
├── actions.ts                # Server actions: registerWithEmail, registerWithGoogle
└── RegisterForm.tsx          # Client form — validation, loading states, error display

app/auth/callback/
└── route.ts                  # OAuth callback — exchanges code for session, redirects to /dashboard
```

---

## Flow

### Email Registration

```
User fills RegisterForm
  → react-hook-form + Zod validates client-side
  → registerWithEmail(formData) called (server action)
    → Zod validates server-side
    → supabase.auth.signUp() creates account
      → success → redirect("/register/verify-email")
      → field error (e.g. duplicate email) → setError() highlights the field
      → general error → toast.error() shown
```

### Google OAuth

```
User clicks "Google দিয়ে নিবন্ধন করুন"
  → registerWithGoogle() called (server action)
    → supabase.auth.signInWithOAuth() initiates flow
    → redirect to Google consent screen
      → Google redirects back to /auth/callback?code=...
        → exchangeCodeForSession(code) completes auth
        → redirect to /dashboard
```

---

## Validation

Validation runs **twice** — client-side in `RegisterForm` (react-hook-form + Zod) and server-side in `actions.ts` (Zod again). Both use the same rules. All error messages are in Bengali.

| Field              | Rule                                                                                              |
| ------------------ | ------------------------------------------------------------------------------------------------- |
| `full_name`        | Min 2 chars, max 100                                                                              |
| `email`            | Valid email format                                                                                |
| `phone`            | Valid Bangladeshi number — accepts `+880`, `880`, `0`, or no prefix, followed by `1[3-9]XXXXXXXX` |
| `password`         | Min 6 characters                                                                                  |
| `confirm_password` | Must match `password`                                                                             |

---

## State & Error Handling

`RegisterForm` manages two independent loading states:

| State           | Covers            |
| --------------- | ----------------- |
| `loading`       | Email form submit |
| `googleLoading` | Google button     |

This prevents both buttons from being disabled at the same time if only one is in progress.

**Error routing:**

| Error type                       | How it's shown                                                  |
| -------------------------------- | --------------------------------------------------------------- |
| Field validation error (client)  | Inline under each input via react-hook-form                     |
| Field error returned from server | `setError()` maps server errors back to the same inline display |
| General server error             | `toast.error()` via Sonner                                      |
| Google OAuth failure             | `toast.error()` via Sonner                                      |

---

## Key Implementation Detail

`RegisterForm` is a **client component** (`"use client"`), but `actions.ts` contains **server actions** (`"use server"`). The form collects validated data, manually builds a `FormData` object, and passes it to the server action — this is the standard Next.js App Router pattern for calling server actions from client components.

```ts
const fd = new globalThis.FormData();
fd.append("full_name", data.full_name);
// ...
const result = await registerWithEmail(fd);
```

`globalThis.FormData` is used instead of plain `FormData` to avoid type conflicts in some TypeScript environments.

---

## OAuth Callback (`/auth/callback`)

```ts
// app/auth/callback/route.ts
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    await supabase.auth.exchangeCodeForSession(code);
  }

  return NextResponse.redirect(`${origin}/dashboard`);
}
```

Supabase sends the user back here with a `?code=` param after Google consent. The route exchanges it for a session and redirects to `/dashboard`. If no code is present (e.g. user cancelled), it still redirects to `/dashboard` — you may want to redirect to `/login` instead in that case.

---

## Environment Variables

| Variable               | Description                                                                           |
| ---------------------- | ------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | App's public base URL — used as the OAuth `redirectTo` base (e.g. `https://cgcp.com`) |

Supabase URL and anon key are also required (set in `lib/supabase/server.ts`).

---

## Dependencies

| Package                   | Used for                                                   |
| ------------------------- | ---------------------------------------------------------- |
| `react-hook-form`         | Form state, submission, and programmatic `setError`        |
| `@hookform/resolvers/zod` | Connects Zod schema to react-hook-form                     |
| `zod`                     | Validation schema (shared logic between client and server) |
| `sonner`                  | Toast notifications for general errors                     |
| `@supabase/ssr`           | `createClient()` for server-side Supabase access           |
| `lucide-react`            | `Loader2` spinner icon                                     |
