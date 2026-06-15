# Login Module

Handles user authentication for CGCP via **email/password** or **Google OAuth**, with Bengali-language validation, dual-layer rate limiting, and progressive UI feedback.

---

## Files

```
app/(auth)/login/
├── page.tsx                          # Login page — wraps LoginForm in a Card
└── actions.ts                        # Server actions: loginWithEmail, loginWithGoogle, logout

components/auth/login/
├── LoginForm.tsx                     # Main form — state, rate limit UI, error handling
├── PasswordField.tsx                 # Password input with show/hide toggle
└── GoogleButton.tsx                  # Google OAuth button with its own loading state

lib/schemas/auth/
└── login.ts                          # Zod schema + LoginFormData type
```

---

## Flow

### Email Login

```
User fills LoginForm
  → react-hook-form + Zod validates client-side
  → loginWithEmail(formData) called (server action)
    → Upstash rate limiter checks IP (5 attempts / 15 min sliding window)
      → blocked → return { blocked: true } → red banner shown, form locked
    → Zod validates server-side
    → supabase.auth.signInWithPassword()
      → success → redirect("/dashboard")
      → error → return { fieldError, remaining } → inline error + attempt counter updated
```

### Google Login

```
User clicks "Google দিয়ে প্রবেশ করুন"
  → loginWithGoogle() called (server action)
    → supabase.auth.signInWithOAuth() initiates flow
    → redirect to Google consent screen
      → Google redirects back to /auth/callback?code=...
        → exchangeCodeForSession(code) completes auth
        → redirect to /dashboard
```

---

## Rate Limiting

This module has **two independent layers** of rate limiting working together.

### Server-side (Upstash Redis)

- **5 attempts per 15 minutes** per IP address, using a sliding window algorithm.
- Configured in `actions.ts` with `@upstash/ratelimit`.
- On block: returns `{ blocked: true, error: "..." }` — the form locks completely.
- On each failed attempt: returns `remaining` (attempts left before block).

### Client-side (React state)

- Tracks failed attempts locally in `clientAttempts` state.
- Locks the form after 5 client-side failures even if the server hasn't blocked yet.
- Acts as an immediate guard — prevents extra server calls when the user is clearly failing.

### How they combine

```ts
const isBlocked = serverBlocked || clientAttempts >= 5;
```

Whichever triggers first locks the form. The `effectiveRemaining` counter uses the server's value when available, otherwise falls back to `5 - clientAttempts`:

```ts
const effectiveRemaining =
  serverRemaining !== null ? serverRemaining : Math.max(0, 5 - clientAttempts);
```

---

## UI States

### Rate limit banners

| Condition                             | Banner                                       |
| ------------------------------------- | -------------------------------------------- |
| `clientAttempts >= 3` and not blocked | ⚠️ Yellow warning — shows remaining attempts |
| `isBlocked`                           | 🔒 Red error — links to `/forgot-password`   |

### Button states

All interactive elements (`LoginForm` submit, `GoogleButton`, `PasswordField` toggle, "Remember Me" checkbox) are disabled when `isBlocked` is true. The `PasswordField` also sets `tabIndex={-1}` on the forgot-password link when disabled to remove it from keyboard navigation.

---

## Component Breakdown

### `LoginForm`

The orchestrator. Manages all state: `loading`, `serverBlocked`, `serverRemaining`, `clientAttempts`. Handles server action responses and routes errors to the right place.

### `PasswordField`

Isolated password input component. Owns its own `showPassword` toggle state. Receives `register`, `errors`, and `disabled` from `LoginForm` via props — it doesn't manage form state itself.

### `GoogleButton`

Isolated Google OAuth button. Owns its own `loading` state independently from the email form's loading state. Accepts a `disabled` prop so `LoginForm` can lock it during rate limiting.

---

## Validation

| Field        | Rule                         |
| ------------ | ---------------------------- |
| `email`      | Valid email format           |
| `password`   | Min 6 characters             |
| `rememberMe` | Boolean, defaults to `false` |

Validation runs client-side (react-hook-form + Zod) and server-side (Zod again) independently.

> **Note:** `rememberMe` is currently passed to the server but Supabase session persistence is handled by the Supabase client config, not this field directly. You may need to wire this up separately if custom session duration is needed.

---

## Error Handling

| Scenario                                      | How it's shown                                    |
| --------------------------------------------- | ------------------------------------------------- |
| Field validation error (client)               | Inline under each field                           |
| Field error from server (e.g. wrong password) | `setError()` maps to inline display               |
| Server rate limit block                       | `serverBlocked = true` → red banner + form locked |
| General server error                          | `toast.error()` via Sonner                        |
| Google OAuth failure                          | `toast.error()` via Sonner                        |

---

## Logout

`logout()` is also exported from `actions.ts`:

```ts
export async function logout(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
```

Import and call this from any server action or route handler to sign the user out and redirect to `/login`.

---

## Environment Variables

| Variable                   | Description                                                        |
| -------------------------- | ------------------------------------------------------------------ |
| `UPSTASH_REDIS_REST_URL`   | Upstash Redis REST URL (auto-read by `Redis.fromEnv()`)            |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST token (auto-read by `Redis.fromEnv()`)          |
| `NEXT_PUBLIC_SITE_URL`     | App's public base URL — used as the Google OAuth `redirectTo` base |

---

## Dependencies

| Package                   | Used for                                         |
| ------------------------- | ------------------------------------------------ |
| `react-hook-form`         | Form state, submission, `setError`               |
| `@hookform/resolvers/zod` | Connects Zod schema to react-hook-form           |
| `zod`                     | Validation schema                                |
| `@upstash/ratelimit`      | Server-side sliding window rate limiting         |
| `@upstash/redis`          | Redis client for Upstash                         |
| `sonner`                  | Toast notifications                              |
| `@supabase/ssr`           | `createClient()` for server-side Supabase access |
| `lucide-react`            | `Loader2`, `Eye`, `EyeOff` icons                 |
