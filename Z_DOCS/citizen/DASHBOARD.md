# Citizen Dashboard, Report History & Report Detail

## Files covered
- `app/(citizen)/dashboard/page.tsx` + `lib/queries/citizen/dashboard.ts`
- `app/(citizen)/report/history/page.tsx` + `lib/queries/citizen/report-history.ts`
- `app/(citizen)/report/[id]/page.tsx` + `app/(citizen)/report/[id]/actions.ts` + `lib/queries/citizen/report-details.ts`

## What it does
This is how a citizen *views* the reports they've submitted — from a quick overview (dashboard), to a full filterable list (history), to one report's full lifecycle (detail page with AI verdict, department assignment, timeline, upvotes).

## Dashboard (`/dashboard`)
- Requires login and a completed profile (redirects to `/profile/complete` otherwise)
- Loads 3 things in parallel: profile summary, the 5 most recent reports, and aggregate stats
- Stats are computed in-memory from all the citizen's reports (not a SQL aggregate): `total`, `resolved`, `pending` (status is one of `pending`/`ai_verified`/`assigned`/`in_progress`), `emergency` (count where `is_emergency = true`)
- This is a snapshot view — for the full list, the citizen goes to Report History

## Report History (`/report/history`)
- `export const revalidate = 0` — always fetches fresh, since this is user-specific data that shouldn't be cached
- Shows the same kind of summary cards (total/pending/resolved) plus the complete list of the citizen's reports
- A prominent "New Report" button links to `/report/new`
- `ACTIVE_STATUSES` (imported from a shared config) defines which statuses count as "pending" — kept consistent with the dashboard's definition

## Report Detail (`/report/[id]`)
The richest page — assembles a full picture of one report's life:
- **AI Verdict** — shows the automated verification result (from `report/new`'s AI pipeline: genuine/rejected, confidence score, verdict text)
- **Media Gallery** — all uploaded images/videos
- **Assigned Department** — which government department is handling it, and when it was assigned
- **Resolution Note** — if resolved, the note from whoever closed it
- **Report Timeline** + **Update History** — status changes over time (`report_updates` table)
- **Upvote button** — other citizens can upvote a report to show it matters to them too
- **Reopen button** — only shown when `status === "resolved"`, lets the original citizen reopen it if the issue isn't actually fixed
- **Share button** — share the report externally

### Ownership rules (in `actions.ts`)
- **Reopening** is ownership-gated: the server action re-checks `citizen_id === user.id` both when reading the report and again when writing the update — a double-check, not just a single query filter. Only reports with `status === "resolved"` can be reopened; reopening sets status to `"reopened"` and inserts a public `report_updates` row explaining what happened.
- **Upvoting** is NOT ownership-gated — any logged-in citizen can upvote any report, as long as it isn't `ai_rejected`. Toggling twice removes the upvote (checks for an existing row in `report_upvotes` first, deletes if found, inserts if not). The `upvote_count` on the `reports` table is kept in sync manually on each toggle rather than computed via a SQL count — so it can drift if rows are ever modified directly in the database.
- Both actions call `revalidatePath()` on the report page after mutating, so the UI reflects the change without a full reload.

## Notes
- The `dashboard.ts` and `report-history.ts` query files both fetch and lightly reshape the same underlying `reports` table, but for slightly different purposes (snapshot vs. full list) — they aren't reusing a single shared query function, so if the report schema changes, both files need updating.
