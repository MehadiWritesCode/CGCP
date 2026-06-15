# Citizen Dashboard Module

The main landing page for authenticated citizens after login. Shows a personalized welcome, report stats, quick service links, and the 5 most recent reports.

---

## Files

```
app/(citizen)/dashboard/
└── page.tsx                                      # Server component — auth, profile guard, data fetch

lib/queries/citizen/
└── dashboard.ts                                  # getDashboardProfile(), getDashboardReports(), getDashboardStats()

components/citizen/dashboard/
├── DashboardContent.tsx                          # Client layout — composes all sections
├── StatsGrid.tsx                                 # 4-stat summary grid
├── QuickActions.tsx                              # Static quick-link grid
└── RecentReports.tsx                             # Last 5 reports with status badges
```

---

## Flow

```
page.tsx (Server Component)
  → auth check → redirect /login if no user
  → getDashboardProfile(user.id)
    → is_profile_complete = false → redirect /profile/complete
  → Promise.all([
      getDashboardReports(user.id),   ← last 5 reports, newest first
      getDashboardStats(user.id),     ← lifetime stats from all reports
    ])
  → renders <DashboardContent profile stats reports />
```

---

## Data Fetching

All queries are in `lib/queries/citizen/dashboard.ts`. No Zod validation — these are internal dashboard queries with minimal risk surface.

### `getDashboardProfile(userId)`

Selects only: `full_name`, `total_reports`, `is_profile_complete`, `district` — nothing sensitive.

### `getDashboardReports(userId)`

Selects last 5 reports ordered by `created_at DESC`. Fields: `id`, `title`, `status`, `sub_category`, `created_at`, `district`, `is_emergency`.

### `getDashboardStats(userId)`

Queries **all** reports for the user (only `status` and `is_emergency` fields) and computes lifetime totals:

| Stat        | How calculated                                                          |
| ----------- | ----------------------------------------------------------------------- |
| `total`     | `reports.length` — count of all reports                                 |
| `resolved`  | Count where `status === "resolved"`                                     |
| `pending`   | Count where status in `{ pending, ai_verified, assigned, in_progress }` |
| `emergency` | Count where `is_emergency === true`                                     |

Runs in parallel with `getDashboardReports` via `Promise.all` in `page.tsx`.

---

## Components

### `StatsGrid`

4 stat cards driven by `statConfig` array — each has a key, label, icon, and color. Adding a new stat card only requires adding an entry to `statConfig`.

### `QuickActions`

Fully static — hardcoded `actions` array of `{ label, href, emoji }`. No props. Links to: hospitals, emergency services, chatbot, complaints.

### `RecentReports`

- Maps `status` to Bengali label + color via `statusLabel` record
- Maps `sub_category` to Bengali label via `categoryLabel` record — falls back to raw value if not found
- Empty state: shows a "প্রথম রিপোর্ট করুন" CTA button
- Mobile layout: edge-to-edge (border-y only, no rounded corners) — achieved via `-mx-4 md:mx-0` wrapper in `DashboardContent`
- Each row links to `/report/:id`
- Unknown status values fall back to `{ label: report.status, color: "bg-gray-100 text-gray-600" }`

### `DashboardContent`

- Extracts first name from `profile.full_name` for greeting (`"আবু বকর"` → `"আবু"`)
- Falls back to `"নাগরিক"` if name is missing
- Shows district from profile under the greeting

---

## Status Labels (Bengali)

| Status        | Label         |
| ------------- | ------------- |
| `pending`     | অপেক্ষমান     |
| `ai_verified` | AI যাচাইকৃত   |
| `ai_rejected` | প্রত্যাখ্যাত  |
| `assigned`    | নিযুক্ত       |
| `in_progress` | চলমান         |
| `resolved`    | সমাধান হয়েছে |
| `closed`      | বন্ধ          |
| `reopened`    | পুনরায় খোলা  |

---

## Dependencies

| Package           | Used for                                 |
| ----------------- | ---------------------------------------- |
| `@supabase/ssr`   | Server-side Supabase client              |
| `next/navigation` | `redirect()` for auth and profile guards |
| `lucide-react`    | Icons in StatsGrid                       |
