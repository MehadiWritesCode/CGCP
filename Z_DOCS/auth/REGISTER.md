# Register

## Files covered
- `app/(auth)/register/page.tsx` — register page (server component)
- `app/(auth)/register/actions.ts` — server actions (`registerWithEmail`, `registerWithGoogle`)
- `components/auth/register/RegisterForm.tsx` — client form

## What it does
Creates a new user account (email/password or Google) and kicks off Supabase's built-in email verification flow.

## Flow
1. The form has 5 fields: `full_name`, `email`, `phone`, `password`, `confirm_password` — validated client-side with zod
2. Phone number validation follows a Bangladeshi number pattern: `^(\+880|880|0)?1[3-9]\d{8}$` — so `01XXXXXXXXX`, `+8801XXXXXXXXX`, and `8801XXXXXXXXX` are all valid
3. Turnstile captcha must be solved, or submit stays disabled
4. On submit, `registerWithEmail(formData)` runs server-side:
   - Turnstile is verified again server-side
   - zod validates the raw data again (since client validation can be bypassed)
   - **Disposable email check**: uses the `disposable-email-domains` package to block temp-mail domains
     - but there's a whitelist (`gmail.com`, `yahoo.com`, `outlook.com`, `hotmail.com`, `icloud.com`) that's never blocked, even if it accidentally ends up in the disposable list
   - Calls `supabase.auth.signUp()`, passing `full_name` and `phone` as user metadata (`options.data`)
   - If the email is already registered, Supabase's error message is checked for `"already registered"` and a field-specific error is returned

## Success state
Registration doesn't redirect on success — instead, the form area switches to an inline success message (with a ✅ icon) saying a verification link was sent to their email. The user has to click that link to activate the account.

## Google OAuth
Same as login — uses the same `signInWithGoogle()` from `auth.shared.ts` (re-exported as `registerWithGoogle`). Signing up via Google skips email verification, since Google already provides a verified email.

## Security notes
- Disposable email blocking exists to prevent spam/fake accounts, but major providers are whitelisted to avoid false positives
- Password/confirm_password mismatch is caught by zod's `.refine()`, with the error attached to the `confirm_password` field
- There's no rate limiting here (unlike login) — the assumption is that the captcha + disposable-email check are enough for registration abuse
