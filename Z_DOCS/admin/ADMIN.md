# Admin Panel

## Files covered
- `app/admin/layout.tsx` — shared sidebar/nav shell for all admin pages
- `app/admin/dashboard/` — overview stats
- `app/admin/reports/` — all reports across the platform
- `app/admin/complaints/` — citizen complaints against departments
- `app/admin/departments/` — department CRUD + staff assignment
- `app/admin/users/` — user management, role changes
- `app/admin/analytics/` — deeper reporting/analytics

## Who can access this
**Access control lives in `proxy.ts` (the Next.js middleware), not in `app/admin/layout.tsx`.** Every request under `/admin/*` gets checked there: it fetches the user's `role` from `profiles`, and if it isn't `"admin"`, it redirects to that user's actual dashboard (citizen/department) before the page ever renders. The `AdminLayout` component itself does NOT re-check the role — it just loads and displays the admin's name/avatar. This is an important distinction: if someone ever bypasses or misconfigures the middleware matcher, the layout alone would not stop a non-admin from seeing admin pages.

Some individual actions duplicate the check anyway — e.g. `getAdminDashboardStats()` re-verifies `role === "admin"` itself, returning `null` otherwise, as defense-in-depth. Others (e.g. `updateUserRole`, `toggleUserActive` in `app/admin/users/actions.ts`) do **not** re-check the caller's role — they trust the middleware + Supabase RLS policies entirely. Worth being careful about if refactoring routes.

## Dashboard (`/admin/dashboard`)
`getAdminDashboardStats()` pulls the whole platform's `reports`, `profiles`, `departments`, and `complaints` tables in parallel, then computes everything **in application code** rather than via SQL aggregates:
- Totals: reports, users, departments, citizens
- Reports broken down by status (`pending`, `assigned`, `in_progress`, `resolved`, `ai_rejected`)
- Reports grouped by department (built via a `Map` keyed on `assigned_dept_id`)
- Resolution rate (% resolved) and average resolution time in hours (computed from `resolved_at - created_at` across all resolved reports)
- Complaint stats broken down by status (`submitted`, `under_review`, `resolved`, `rejected`)

Because this fetches every row from several tables into memory, it will get slower as the dataset grows — there's no pagination or SQL-side aggregation here.

## Reports (`/admin/reports`)
Lets an admin see and manage every report platform-wide (not just their own, unlike the citizen dashboard). This is the admin's window into the same reports created via the citizen `report/new` flow and processed by the AI pipeline.

## Complaints (`/admin/complaints`)
`updateComplaintStatusAction` lets an admin move a citizen's complaint (filed via `services/complaints`) through a status lifecycle — `submitted` → `under_review` → `resolved`/`rejected`.

## Departments (`/admin/departments`)
Full CRUD for government departments, plus staff management:
- `getAllDepartments()` — list with computed `staff_count` per department (counted from `profiles.department_id`, not a stored counter column)
- `getDepartmentDetail(id)` — one department + its staff list
- `createDepartment` / `updateDepartment` / `deleteDepartment`
- `assignUserToDepartment` / `removeUserFromDepartment` / `bulkAssignUsersToDepartment` — moves citizens into department-staff roles by setting `profiles.department_id`
- `getAvailableCitizens()` — citizens not yet assigned anywhere, for the assignment UI

This is where department accounts (`police`, `urban_local`, `fire_service`, `health`, `education` roles) actually get created and staffed — connecting back to the `categoryToDept` mapping used in the AI report-verification pipeline (`report/new/actions/verifyReport.ts`).

## Users (`/admin/users`)
- `getAllUsers(search?)` — searchable list of all platform users
- `getUserDetail(userId)` — one user's full profile
- `updateUserRole(userId, role, departmentId?)` — changes a user's role (e.g. promoting a citizen to a department staff member); if the new role is `"citizen"`, `department_id` is explicitly cleared, otherwise it's set to whatever `departmentId` was passed
- `toggleUserActive(userId, isActive)` — enable/disable an account

Note: these two files (`users/actions.ts` and `departments/actions.ts`) each construct their own Supabase server client manually via `createServerClient` + cookie handling, rather than importing the shared `lib/supabase/server.ts` helper used almost everywhere else in the app — functionally equivalent, but a small inconsistency worth knowing about if standardizing later.

## Analytics (`/admin/analytics`)
`getAnalyticsData()` — a deeper reporting layer beyond the dashboard summary (trends over time, category breakdowns, etc.) for admins who want more than the headline numbers.
