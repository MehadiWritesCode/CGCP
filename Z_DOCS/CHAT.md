# Citizen ↔ Department Direct Messaging

**Not to be confused with `Z_DOCS/CHATBOT.md`.** That doc covers the AI legal/health/farming/education assistant (`app/chatbot`). This doc covers a completely separate feature: real-time 1-to-1 text chat between a citizen and a government department's staff, with admins able to see every conversation.

## Files covered

- `lib/chat/actions.ts` — all server actions (shared by both citizen and department UIs)
- `app/(citizen)/chat/page.tsx` — citizen-side inbox
- `app/department/chat/page.tsx` — department-side inbox
- `components/chat/` — `ConversationList`, `ChatWindow`, `ChatInput`, `TypingIndicator`, `MessageBubble`
- `hooks/useChatMessages.ts` — realtime subscription hook used by `ChatWindow`

## Data model (inferred from queries)

Three tables, none of which have a dedicated schema doc elsewhere in this repo:

- `chat_conversations` — `id`, `citizen_id`, `department_id`, `last_message_at`. One row per citizen↔department pair (looked up by that pair, so a citizen gets at most one thread per department).
- `chat_messages` — `id`, `conversation_id`, `sender_id`, `sender_role` (`citizen` / `department` / `admin`), `content`, `media_url`, `media_type`, `report_id` (optional link back to a specific report), `is_read`, `created_at`.
- `chat_typing_status` — `conversation_id`, `user_id`, `is_typing`, `updated_at`, upserted on `(conversation_id, user_id)`.

## Server actions (`lib/chat/actions.ts`)

- **`getOrCreateConversation(departmentId)`** — citizen-only entry point. Looks for an existing `(citizen_id, department_id)` row first; creates one if none exists. Used when a citizen starts a new chat with a department from the "new chat" picker.
- **`getMyConversations()`** — role-aware: citizens see only their own threads, department staff see only their department's threads (via `profile.department_id`), admins see *all* conversations with no filter. Also batch-fetches citizen names, department names, last-message preview, and per-conversation unread count in a handful of parallel/batched queries rather than N+1 lookups.
- **`getConversationHistory(conversationId)`** — full message list for one thread, with sender names resolved via a batched `profiles` lookup.
- **`sendMessage(conversationId, content, options?)`** — inserts the message, tags it with the sender's role (derived server-side from `profiles.role`, not trusted from the client), and bumps `last_message_at` on the conversation so inbox ordering stays correct. Optionally attaches `mediaUrl`/`mediaType`/`reportId`.
- **`markMessagesRead(conversationId)`** — flips `is_read` on every unread message *not* sent by the current user.
- **`setTypingStatus(conversationId, isTyping)`** — upserts into `chat_typing_status`.

**No zod schema visible here** — unlike most other write actions in this codebase (see `lib/schemas/`), message content isn't validated server-side beyond existence checks implied by the DB call. Worth adding if hardening this flow.

## Realtime (`hooks/useChatMessages.ts`)

Subscribes to a single Supabase Realtime channel per open conversation (`chat:${conversationId}`) and listens for three separate `postgres_changes` events:

- `INSERT` on `chat_messages` — appends the new message (de-duped by `id`, so an optimistic local insert + the realtime echo don't double up); auto-marks it read immediately if the conversation is currently open and the sender wasn't the current user.
- `UPDATE` on `chat_messages` — used purely to sync `is_read` flips (e.g. read receipts) into local state.
- `*` on `chat_typing_status` — drives the typing indicator; ignores the current user's own typing events.

The channel is torn down and re-subscribed whenever `conversationId` changes, and cleaned up on unmount.

## Citizen inbox (`app/(citizen)/chat/page.tsx`)

Client component. On load, fetches the citizen's conversations *and* the list of active departments (for starting a new chat) in parallel. Includes department search/filter when starting a new conversation via `getOrCreateConversation`.

## Department inbox (`app/department/chat/page.tsx`)

Same shape as the citizen inbox but simpler — department staff don't start new conversations (only citizens do), they just respond. Polls `getMyConversations()` every 15 seconds *in addition to* the realtime subscription, specifically so new incoming threads (not just new messages within an already-open thread) show up in the sidebar without a manual refresh.

## Notes / things to know if extending this

- This chat system has its own read/unread and realtime plumbing, entirely separate from the in-app notifications system documented in `Z_DOCS/citizen/NOTIFICATIONS.md` — a new chat message does **not** create a row in the `notifications` table, so a citizen with the chat page closed won't get an in-app notification bell alert for it. Push notifications (see `Z_DOCS/PUSH_NOTIFICATIONS.md`) are also not wired into this flow — only report-status changes trigger `sendPushToUser`, not new chat messages.
- Admins seeing *all* conversations with no filter in `getMyConversations()` means this scales linearly with total platform conversations for the admin view — fine at small scale, worth revisiting if usage grows.
- `senderName` on realtime-inserted messages is left as an empty string (see the comment in `useChatMessages.ts`) rather than resolved — only messages loaded via `getConversationHistory` on initial load have names attached. A component consuming this hook needs to handle that gap (e.g. falling back to "you" for the current user, or refetching).
