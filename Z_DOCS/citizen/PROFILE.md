# Citizen Profile — Completion & Editing

## Files covered
- `app/(citizen)/profile/complete/page.tsx` + `actions.ts` — first-time mandatory profile setup (NID verification)
- `app/(citizen)/profile/page.tsx` + `actions.ts` — later profile viewing/editing

## What it does
Two separate flows for the same `profiles` table: a **one-time mandatory setup** right after signup (captures NID and address), and an **ongoing edit page** for everything else.

## Profile Complete (`/profile/complete`)
This page is the gate every new user must pass through — `getUserDashboardPath()` (used across login/register/OAuth) sends anyone with `is_profile_complete = false` here before they can reach any dashboard.

Fields collected: National ID (`national_id`), date of birth, gender, and full address (division → district → upazila → union/ward → village/area → road/house → postal code — Bangladesh's administrative hierarchy).

- **NID format check**: must be exactly 10, 13, or 17 digits (the three valid formats for Bangladeshi NIDs — old, new smart-card, and birth-certificate-based)
- **NID overwrite protection**: before updating, it checks if `national_id` is already set on the profile — if so, the action refuses with *"NID already set"*. This is a deliberate one-way lock: once set, a citizen can't self-service change their NID through this form (presumably to prevent identity swapping after verification)
- On success: sets `is_profile_complete: true` and redirects straight to `/dashboard`

## Profile Edit (`/profile`)
Once the mandatory fields are done, this page lets the citizen update almost everything **except** the NID:
- `full_name`, `phone`, `date_of_birth`, `gender`, and the full address chain — all optional/updatable
- Notably, `national_id` is not part of this form's schema at all — it's permanently excluded from self-editing after the initial completion
- Same phone regex as elsewhere (`^(\+880|880|0)?1[3-9]\d{8}$`), same 4-digit postal code check
- Layout: an `AvatarCard` at top, then a 2-column layout — read-only info summary on the left (sticky on desktop), editable form on the right
- The user ID for the update always comes from the server-side session (`user.id`), never trusted from client input — same pattern used throughout the app

## Notes
- Both actions use the same phone/postal-code validation patterns duplicated across files (`profile/actions.ts`, `profile/complete/actions.ts`, `register/actions.ts`) — not shared from a single schema file, so a future regex change needs updating in multiple places
- Both use React's `useActionState`-style pattern (`_prev` param + returned state object with `success`/`message`/`errors`), consistent with how forms are built elsewhere in the app
