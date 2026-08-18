# Profile Complete Module

One-time onboarding step required after registration. Citizens must fill in their NID, date of birth, gender, and permanent address before accessing the platform. The middleware enforces this gate — no authenticated user with `is_profile_complete = false` can bypass this page.

---

## Files

```
app/(citizen)/profile/complete/
├── page.tsx          # Server component — auth + completion guard, renders form
└── actions.ts        # completeProfileAction() — validates, checks NID, updates profile

components/citizen/profile/
└── ProfileCompleteForm.tsx    # Client form — useActionState, react-hook-form, error sync

lib/schemas/citizen/
└── profileSchema.ts           # completeProfileSchema + CompleteProfileFormData type
```

---

## Flow

```
User lands on /citizen/profile/complete
  → page.tsx: getMyProfile()
    → no profile → redirect /login
    → is_profile_complete = true → redirect /dashboard (already done)
  → renders <ProfileCompleteForm />
    → user fills NID, DOB, gender, address
    → form submitted via native action (useActionState)
      → completeProfileAction()
        → auth check
        → Zod validation → return field errors on failure
        → check existing NID → block if already set
        → UPDATE profiles SET ... is_profile_complete = true
        → redirect /dashboard
```

---

## Server Action (`completeProfileAction`)

Uses the `useActionState` pattern — takes `(_prev, formData)` and returns `CompleteProfileState`.

**Steps in order:**

1. **Auth check** — returns error if no session
2. **Zod validation** — returns `{ errors }` map on failure
3. **NID overwrite guard** — queries `profiles.national_id` first; returns error if already set (prevents re-submission from devtools or direct POST)
4. **Profile update** — sets all fields + `is_profile_complete: true`
5. **Redirect** — `redirect("/dashboard")` on success

---

## Client Form (`ProfileCompleteForm`)

Uses **both** `useActionState` and `react-hook-form` together:

- `useActionState` drives the actual form submission (native `<form action={formAction}>`)
- `react-hook-form` + Zod handles **client-side validation** and error display
- Server errors from `state.errors` are synced back into react-hook-form via `setError()` in a `useEffect`
- General server error (`state.message`) shows as `toast.error()` via a separate `useEffect`

This pattern gives instant client-side feedback while keeping the action progressive-enhancement compatible.

---

## Validation (`completeProfileSchema`)

| Field             | Rule                                                                        |
| ----------------- | --------------------------------------------------------------------------- |
| `national_id`     | Length must be exactly 10, 13, or 17 digits                                 |
| `date_of_birth`   | Required, non-empty string                                                  |
| `gender`          | Enum: `male`, `female`, `other`                                             |
| `division`        | Required                                                                    |
| `district`        | Required                                                                    |
| `upazila`         | Required                                                                    |
| `union_or_ward`   | Required                                                                    |
| `village_or_area` | Optional                                                                    |
| `road_or_house`   | Optional                                                                    |
| `postal_code`     | Optional — if provided, must be exactly 4 digits; empty string also allowed |

---

## Guards

| Condition                                    | Behavior                                                 |
| -------------------------------------------- | -------------------------------------------------------- |
| No session                                   | `page.tsx` redirects to `/login`                         |
| Profile already complete                     | `page.tsx` redirects to `/dashboard`                     |
| NID already set in DB                        | Action returns error — cannot overwrite                  |
| Accessed while `is_profile_complete = false` | Middleware forces redirect here from any protected route |

---

## Dependencies

| Package                            | Used for                                 |
| ---------------------------------- | ---------------------------------------- |
| `react-hook-form` + `FormProvider` | Client-side validation and error display |
| `@hookform/resolvers/zod`          | Zod integration                          |
| `zod`                              | Validation schema                        |
| `useActionState` (React 19)        | Server action state management           |
| `sonner`                           | Toast for general server errors          |
| `@supabase/ssr`                    | Server-side Supabase client              |
