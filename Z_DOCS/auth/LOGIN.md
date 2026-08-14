# Login

## Files covered
- `app/(auth)/login/page.tsx` — login page (server component, just layout)
- `app/(auth)/login/actions.ts` — server actions (`loginWithEmail`, `loginWithGoogle`, `logout`)
- `app/(auth)/auth.shared.ts` — Google OAuth + Turnstile guard, shared between login and register
- `components/auth/login/LoginForm.tsx` — client form (react-hook-form + zod)
- `components/auth/login/PasswordField.tsx` — password input with show/hide toggle
- `components/auth/login/GoogleButton.tsx` — Google OAuth button
- `lib/schemas/auth/login.ts` — Zod validation schema

## What it does
Signs a user in with email/password or Google, then redirects them to the right dashboard based on their role.

## Email login flow
1. `LoginForm` validates client-side with zod (valid email, password ≥ 6 chars)
2. The Cloudflare **Turnstile** captcha must be solved before the submit button becomes clickable
3. On submit, the `loginWithEmail(formData)` server action runs:
   - Verifies the captcha token server-side via `guardTurnstile()`
   - Gets the client IP (`x-forwarded-for` → `x-real-ip` → falls back to `"anonymous"`)
   - Checks rate limit with **Upstash Redis** — sliding window of **5 attempts / 15 minutes**, key prefix `login_attempt`
   - If Redis itself fails, it **fails open** (login isn't blocked, the error is just logged)
   - Validates the raw form data again server-side with zod
   - Calls `supabase.auth.signInWithPassword()`
   - On failure, returns a generic error: *"email or password is incorrect"* — doesn't say which one, to prevent attackers from figuring out which emails are registered
4. On success, `getUserDashboardPath(userId)` decides where to redirect:
   - No profile, or `is_profile_complete = false` → `/profile/complete`
   - `role === "admin"` → `/admin/dashboard`
   - Department role (`police`, `urban_local`, `fire_service`, `health`, `education`) → `/department/dashboard`
   - Otherwise (regular citizen) → `/dashboard`

## Google OAuth flow
`signInWithGoogle()` in `auth.shared.ts` is shared by both login and register:
- Calls `supabase.auth.signInWithOAuth({ provider: "google", redirectTo: "<SITE_URL>/auth/callback" })`
- After Google redirects back, it lands on `/auth/callback` (a separate route handler that exchanges the code for a session)

## Client-side protection (UI level only)
- `clientAttempts` state shows a warning banner after 3 failed attempts
- At 5 attempts, the client also blocks the form (`isBlocked = serverBlocked || clientAttempts >= 5`)
- The Turnstile widget **remounts** after every failed attempt (key changes) so the old token can't be reused
- This is just UX help — the real enforcement happens server-side via Redis

## Security notes
- Rate limiting **fails open**: if Redis is down, login won't be blocked, but the failure gets logged — an intentional trade-off favoring availability over strict lockout
- Whether the email or the password was wrong, the user sees the same generic message, to avoid leaking which emails exist
- The internal throw from `redirect()` (its `digest` starts with `NEXT_REDIRECT`) is specifically caught and re-thrown — otherwise Next.js's redirect mechanism would break

## Logout
`logout()` calls `supabase.auth.signOut()` then redirects to `/login`. No confirmation dialog, it's a direct call.
