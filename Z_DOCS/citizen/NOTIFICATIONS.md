# Citizen Notifications

## Files covered
- `app/(citizen)/notifications/page.tsx`
- `app/(citizen)/notifications/actions.ts`
- `lib/queries/citizen/notification.ts`

## What it does
Shows a citizen their in-app notifications (report verified/rejected, status updates, etc. — these get inserted from other parts of the app, like the AI verification pipeline in `report/new`).

## Flow
- `export const revalidate = 0` — always fetched fresh, same reasoning as report history (user-specific, shouldn't be cached)
- Loads the notification list and the user's display name in parallel
- `unreadCount` is computed client-side from the fetched list (`notifications.filter(n => !n.is_read).length`) rather than a separate count query
- **Mark all as read** (`markAllNotificationsRead`):
  - Validates `userId` is a proper UUID with zod before touching the database — a lightweight guard against malformed input
  - Updates all rows where `user_id` matches AND `is_read = false` — i.e. it's a bulk update, not a loop over individual rows
  - Throws (rather than returning an error object) on failure, which is a slightly different error-handling style than the rest of the app's server actions (most return `{ success: false, message }`)
  - Calls `revalidatePath("/notifications")` after the update

## Notes
- There's no per-notification "mark as read" action here — only bulk mark-all. If a citizen wants to dismiss one notification individually, that's not exposed at this layer (may exist in the `NotificationList` component's client-side state only, not persisted).
