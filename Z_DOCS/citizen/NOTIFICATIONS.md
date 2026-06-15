# Notifications Module

Displays a user's notifications in reverse chronological order with unread indicators and a "mark all read" action.

---

## Files

```
app/(citizen)/notifications/
├── page.tsx                                          # Server component — auth, fetch, render
└── actions.ts                                        # markAllNotificationsRead() server action

lib/queries/citizen-notifications/
└── index.ts                                          # fetchUserNotifications(), fetchProfileName()

lib/schemas/citizen/
└── notification.ts                                   # NotificationRowSchema, NotificationType

components/citizen/notification/
├── NotificationList.tsx                              # Renders notification rows
├── MarkAllReadBtn.tsx                                # Client button — useTransition + server action
└── config.ts                                         # Emoji/color config + date formatter
```

---

## Flow

```
page.tsx (Server Component, revalidate = 0)
  → auth check → redirect /login if no user
  → Promise.all([
      fetchUserNotifications(user.id),   ← last 50, newest first
      fetchProfileName(user.id),         ← for Topbar greeting
    ])
  → unreadCount computed in memory
  → renders NotificationList + MarkAllReadButton

MarkAllReadButton (Client Component)
  → visible only if unreadCount > 0
  → onClick: useTransition → markAllNotificationsRead(userId)
    → UUID validation
    → UPDATE notifications SET is_read = true WHERE user_id = ? AND is_read = false
    → revalidatePath("/notifications") → page refetches fresh data
```

---

## Caching

```ts
export const revalidate = 0;
```

Notifications are user-specific and must always be fresh — ISR caching is disabled for this page.

---

## Server Action (`markAllNotificationsRead`)

- Validates `userId` is a proper UUID with Zod **before** touching Supabase — rejects malformed input early
- Only updates rows where `is_read = false` — avoids unnecessary DB writes
- Calls `revalidatePath("/notifications")` to invalidate the page cache after update
- Throws Bengali user-safe error strings — raw Supabase errors are never surfaced

---

## Queries

| Function                         | Query                                                   | Notes                                                          |
| -------------------------------- | ------------------------------------------------------- | -------------------------------------------------------------- |
| `fetchUserNotifications(userId)` | `notifications` — last 50, ordered by `created_at DESC` | Validates response with `NotificationRowSchema.array()`        |
| `fetchProfileName(userId)`       | `profiles.full_name`                                    | Non-fatal — returns `null` on error, page renders without name |

Both are `server-only` — cannot be imported in client components.

---

## Schema (`notification.ts`)

```ts
NotificationRowSchema = {
  id: uuid
  user_id: uuid
  type: NotificationType   // .catch("system") — unknown types fall back to "system"
  title: string (max 500)
  body: string | null (max 2000)
  is_read: boolean
  created_at: datetime
}
```

`NotificationType` is derived from `Constants.public.Enums.notification_type` in `database.types.ts`, so adding a new notification type in Supabase and regenerating types automatically extends this enum.

The `.catch("system")` on the type field means if an unknown `type` value comes from the DB, it silently falls back to `"system"` instead of throwing a parse error.

---

## Notification Types & Display Config (`config.ts`)

| Type               | Emoji | Background |
| ------------------ | ----- | ---------- |
| `report_submitted` | 📝    | blue-50    |
| `report_verified`  | ✅    | green-50   |
| `report_assigned`  | 📋    | purple-50  |
| `report_updated`   | 🔄    | orange-50  |
| `report_resolved`  | 🎉    | green-50   |
| `report_reopened`  | 🔁    | red-50     |
| `complaint_update` | 📣    | yellow-50  |
| `system`           | ⚙️    | gray-50    |

Unknown types fall back to `FALLBACK_NOTIF_CONFIG` (🔔, gray-50).

Dates are formatted with `toLocaleDateString("bn-BD")` — full Bengali date with hour and minute.

---

## `MarkAllReadButton`

Uses `useTransition` instead of `useState(loading)` — keeps the UI responsive during the server action and avoids a manual loading state. The button renders `null` when `unreadCount === 0` so it never appears for users with no unread notifications.

---

## Dependencies

| Package                 | Used for                                                          |
| ----------------------- | ----------------------------------------------------------------- |
| `zod`                   | Row schema validation + UUID check in action                      |
| `server-only`           | Prevents query functions from being imported in client components |
| `useTransition` (React) | Non-blocking loading state for mark-all-read                      |
| `revalidatePath`        | Cache invalidation after mark-all-read                            |
| `@supabase/ssr`         | Server-side Supabase client                                       |
