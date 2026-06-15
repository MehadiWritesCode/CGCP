# Password Reset Flow

Two-step flow for recovering a forgotten password — request a reset link via email, then set a new password after clicking the link.

---

## Files

```
app/(auth)/
├── forgot-password/
│   └── page.tsx       # Step 1 — enter email, send reset link
└── reset-password/
    └── page.tsx       # Step 2 — enter and confirm new password
```

---

## Flow

```
User clicks "পাসওয়ার্ড ভুলে গেছেন?" on login page
  → /forgot-password
    → enters email → supabase.auth.resetPasswordForEmail()
      → Supabase sends email with link to /reset-password
        → user clicks link → /reset-password (with session token in URL)
          → enters new password → supabase.auth.updateUser()
            → success → toast + redirect to /login
```

---

## Step 1 — Forgot Password (`/forgot-password`)

- User enters their email address.
- `supabase.auth.resetPasswordForEmail()` is called with `redirectTo: NEXT_PUBLIC_SITE_URL/reset-password`.
- On success: `sent` state becomes `true` — the form is replaced with a confirmation message and a "লগইন পেজে ফিরুন" button.
- On error: `toast.error()` is shown, form stays visible.

> **Note:** Supabase does not reveal whether the email exists or not — the success state shows regardless, which prevents email enumeration attacks.

---

## Step 2 — Reset Password (`/reset-password`)

- Supabase embeds a session token in the reset link. When the user lands on this page, Supabase automatically restores the session from the URL hash — no manual token handling needed.
- User enters a new password and confirms it.
- `supabase.auth.updateUser({ password })` updates the password for the currently restored session.
- On success: `toast.success()` shown, then `router.push("/login")`.
- On error: `toast.error()` shown, loading state reset.

> **Important:** This page uses `createClient()` from `@/lib/supabase/client` (browser client), not the server client — because the session is restored client-side from the URL hash, not from cookies.

---

## Validation

Both pages use react-hook-form + Zod.

**Forgot password:**

| Field   | Rule               |
| ------- | ------------------ |
| `email` | Valid email format |

**Reset password:**

| Field              | Rule                  |
| ------------------ | --------------------- |
| `password`         | Min 6 characters      |
| `confirm_password` | Must match `password` |

---

## Environment Variables

| Variable               | Description                                                                       |
| ---------------------- | --------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_SITE_URL` | App's public base URL — appended with `/reset-password` as the OAuth `redirectTo` |

---

## Dependencies

| Package                   | Used for                             |
| ------------------------- | ------------------------------------ |
| `react-hook-form`         | Form state and submission            |
| `@hookform/resolvers/zod` | Zod integration                      |
| `zod`                     | Validation schema                    |
| `sonner`                  | Toast notifications                  |
| `@supabase/ssr`           | `createClient()` browser client      |
| `next/navigation`         | `useRouter` for redirect after reset |
