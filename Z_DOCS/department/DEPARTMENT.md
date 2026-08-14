# Department Panel

## Files covered
- `app/department/layout.tsx` — shared shell for department staff pages
- `app/department/dashboard/` — department-specific stats
- `app/department/assigned-reports/` — reports assigned to this department (new + in-progress)
- `app/department/assigned-reports/[id]/` — single report handling (status updates, notes)
- `app/department/resolved/` — resolved report history
- `app/department/team/page.tsx` — staff roster for this department
- `app/department/profile/` — department's own profile info

## Who can access this
Same pattern as Admin: role gating happens in `proxy.ts` middleware, which checks if the user's role is one of `police`, `urban_local`, `fire_service`, `health`, or `education` before allowing `/department/*` routes. If not, redirects to their actual dashboard.

## What it does
This is where department staff (police, urban local govt, fire service, health, education) manage the reports that were **auto-assigned to them by the AI verification pipeline** (see `Z_DOCS/citizen/NEWREPORT.md`). It's the "receiving end" of the citizen reporting flow.

## Report Detail & Status Updates (`assigned-reports/[id]/actions.ts`)
This is the core working file of the department panel:

- **`getReportDetail(reportId)`** — assembles a full report view: location, citizen contact info, media, AI verdict, and update history
  - Reads from a database **view** called `v_reports_masked` rather than the raw `reports` table — this view likely already strips/masks sensitive fields at the database level for anonymous reports
  - The app code *also* re-masks on top of that: if `report.is_anonymous`, the citizen's name is shown as "Unknown" (অজ্ঞাত), phone and email are nulled out — a defense-in-depth layer on top of whatever the view already does
  - Also fires `supabase.rpc("increment_report_view")` — tracks view counts server-side via a Postgres function, not a manual update query
  - Update history entries are annotated with the updater's name by cross-referencing `profiles`, deduplicating IDs first with a `Set` before the lookup query

- **`updateReportStatus(reportId, newStatus, note?)`** — the main action a department officer uses to move a report through its lifecycle (`assigned` → `in_progress` → `resolved`, etc.)
  - Updates the report row's `status`; if the new status is `"resolved"`, also stamps `resolved_at`
  - Inserts a `report_updates` row recording the old/new status transition — this becomes the public timeline the citizen sees on their report detail page
  - Sends the citizen a notification (unless the report is anonymous) with a human-readable Bengali status label, using a `statusMap` translating each `ReportStatus` enum value into Bengali text
  - Note: this same function name (`updateReportStatus`) also exists separately in `app/department/dashboard/actions.ts` — two independent implementations, not shared/imported from one place

- **`addReportNote(reportId, note)`** — adds a note without changing the status (old and new status are set to the same value in the `report_updates` insert, so it shows up in the timeline as a note-only entry)

## Assigned Reports List & In-Progress (`assigned-reports/`)
- `getAssignedReports()` — reports currently assigned to this department, not yet started
- `getInProgressReports()` — reports this department is actively working on
- Split into two separate pages/queries rather than one filtered view — reflects how the UI is organized as two distinct pipeline stages

## Resolved (`resolved/`)
History view of reports this department has already closed out — separate from the active pipeline for a cleaner "done" list.

## Team (`team/page.tsx`)
Read-only staff roster for the officer's own department:
- Shows the department head's contact info (`head_name`, `head_phone`, `head_email` — from the `departments` table itself, separate from regular staff)
- Lists all `profiles` where `department_id` matches the current user's department, split into active/inactive members
- The current user is highlighted in the list ("আপনি" / "You" badge)
- This page builds its own Supabase client inline (`createServerClient` + manual cookie handling) instead of using the shared `lib/supabase/server.ts` helper — same minor inconsistency noted in the Admin module

## Profile (`profile/`)
- `getDepartmentProfile()` — the department's own info (name, type, head contact, etc.)
- `updateDepartmentProfile()` — edit department-level info (likely restricted to department heads, worth checking role logic if extending)
- `updateMyProfile()` — the logged-in staff member's own personal profile (name, phone, designation), separate from the department-wide info

## Notes
- The department side reuses several enum/status concepts from the citizen side (`ReportStatus`, the same `report_updates` table) — so changes to report statuses need to stay consistent across both citizen-facing and department-facing code.
- Anonymous-report masking is handled in two layers here (DB view + app code) — if adding a new field that could identify a citizen, both layers need to be checked.
