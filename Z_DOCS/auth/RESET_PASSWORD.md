# Password Reset & OAuth Callback

## Files covered
- `app/(auth)/forgot-password/page.tsx` — request a reset link (client component, no server action)
- `app/(auth)/reset-password/page.tsx` — set a new password (client component, no server action)
- `app/auth/callback/route.ts` — shared OAuth callback route (used by Google login AND Google register)

## What it does
Lets a user who forgot their password get a reset link by email, then set a new password. Also handles the redirect after Google OAuth sign-in for both login and register.

## Forgot Password flow
1. User enters their email on `/forgot-password`
2. Calls Supabase directly from the browser (no custom server action):
   ```
   supabase.auth.resetPasswordForEmail(email, {
     redirectTo: `${SITE_URL}/reset-password`
   })
   ```
3. Supabase emails a magic link pointing to `/reset-password`
4. UI switches to a "check your email" success screen — doesn't reveal whether the email actually exists in the system
5. No captcha, no rate limiting on this page — lighter protection than login/register since it only sends an email, it doesn't authenticate anyone

## Reset Password flow
1. User clicks the emailed link → lands on `/reset-password`
2. Supabase automatically sets a temporary session from the token in the URL (handled by the Supabase client library, not custom code here)
3. User enters new password + confirm password (same zod pattern as Register: min 6 chars, must match)
4. Calls `supabase.auth.updateUser({ password })` directly from the client
5. On success: toast notification + redirect to `/login`

## Why no server actions here
Unlike login/register, both of these pages call the Supabase client SDK directly in `"use client"` components instead of going through a server action. This works because:
- `resetPasswordForEmail` doesn't need server-side secrets — it's a public Supabase Auth API
- `updateUser` relies on the temporary session Supabase already set from the reset-link token, so there's no separate credential check to protect server-side

## OAuth Callback (`/auth/callback`)
This one route is shared by **both** Google login and Google register, since the OAuth flow itself is identical for both:
1. Google redirects back with a `code` query param
2. `supabase.auth.exchangeCodeForSession(code)` turns that code into a real session
3. Then it reuses the same dashboard-routing logic as email login (`getUserDashboardPath`):
   - No profile / incomplete profile → `/profile/complete`
   - `admin` role → `/admin/dashboard`
   - Department roles (`police`, `urban_local`, `fire_service`, `health`, `education`) → `/department/dashboard`
   - Otherwise → `/dashboard`
4. If the code exchange fails → redirect to `/auth/login?error=oauth_failed`

Note: this `getUserDashboardPath` function is duplicated (not imported) from `login/actions.ts` — same logic, copy-pasted into the route handler.

## Security notes
- Reset-password page has no server-side re-validation of the password before calling `updateUser` — it relies entirely on Supabase's session + zod's client-side check. Since the temporary session already proves the user owns that email (via the link token), this is an acceptable trade-off.
- The duplicated `getUserDashboardPath` in two files (`login/actions.ts` and `auth/callback/route.ts`) is a small maintenance risk — if the role logic changes, both places need updating.
