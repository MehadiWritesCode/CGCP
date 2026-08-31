# Web Push Notifications

Browser push notifications (via the Web Push API + a service worker), separate from the in-app notification bell documented in `Z_DOCS/citizen/NOTIFICATIONS.md`. That system writes rows to a `notifications` table the citizen sees inside the app; this system pushes an OS-level notification even when the tab/app is closed.

## Files covered

- `lib/push/send.ts` — server-side helper that actually sends a push
- `app/api/push/subscribe/route.ts` — save a browser's push subscription
- `app/api/push/unsubscribe/route.ts` — remove a subscription
- `hooks/usePushNotifications.ts` — client hook for permission + subscribe/unsubscribe UI

## How subscribing works

1. Client calls `usePushNotifications().subscribe()`.
2. Browser's `Notification.requestPermission()` is called — if not granted, bails out early.
3. `navigator.serviceWorker.ready` → `pushManager.subscribe(...)` using `NEXT_PUBLIC_VAPID_PUBLIC_KEY` (converted from base64url to a `Uint8Array` via `urlBase64ToUint8Array`).
4. The resulting `PushSubscription` object (endpoint + `p256dh`/`auth` keys) is POSTed as-is to `/api/push/subscribe`.
5. `POST /api/push/subscribe` requires an authenticated Supabase user, validates the payload shape, then **upserts** into `push_subscriptions` keyed on `endpoint` (`onConflict: "endpoint"`) — so re-subscribing the same browser updates the existing row rather than duplicating it.

Unsubscribing is the mirror: the hook fetches the current browser subscription, POSTs its `endpoint` to `/api/push/unsubscribe` (which deletes the matching row scoped to `user_id` *and* `endpoint`), then calls the browser's own `subscription.unsubscribe()`.

## Sending a push (`lib/push/send.ts`)

`sendPushToUser(userId, { title, body, url? })`:

- Loads **all** of that user's saved subscriptions (a user can have several — one per browser/device they've enabled notifications on).
- Sends to every one of them in parallel via the `web-push` package, configured with VAPID keys from `VAPID_SUBJECT`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`.
- **Self-healing**: if a send fails with a `404` or `410` status (subscription expired/the browser revoked it), that row is deleted from `push_subscriptions` automatically. Other errors are just logged, not treated as fatal — one dead subscription doesn't block sending to the user's other devices.

## Where this is actually triggered

Only two call sites in the whole codebase:

- `app/(citizen)/report/new/actions/verifyReport.ts` — after AI verification completes on a new report
- `app/department/assigned-reports/[id]/actions.ts` — inside `updateReportStatus`, when a department officer changes a report's status

So push notifications currently cover **report lifecycle events only**. New chat messages (`Z_DOCS/CHAT.md`) do not trigger a push, even though the underlying `sendPushToUser` helper is generic enough to be reused there.

## Env vars required

```env
VAPID_SUBJECT=mailto:you@example.com
NEXT_PUBLIC_VAPID_PUBLIC_KEY=your_vapid_public_key
VAPID_PRIVATE_KEY=your_vapid_private_key
```

These aren't listed in the main `README.md` environment variables section — worth adding there if push is being relied on in a fresh deploy, otherwise `sendPushToUser` will throw on the `webpush.setVapidDetails(...)` call at import time.

## Notes

- No unsubscribe-on-account-deletion or cleanup job is visible — dead subscriptions only get pruned reactively, when a send to them actually fails.
- The service worker lives at `public/sw.js` (registered separately from this feature's own files — not covered here since it's not chat/push-specific logic).
