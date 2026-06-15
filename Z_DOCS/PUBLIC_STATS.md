# Public Stats Module

A publicly accessible, no-auth statistics dashboard showing aggregated data from all citizen reports on the CGCP platform. Revalidates every 5 minutes.

---

## Files

```
app/public-stats/
├── page.tsx                              # Server component — fetches stats, renders all panels
└── actions.ts                            # getPublicStats() — aggregation logic

lib/queries/public-stats/
└── index.ts                              # Raw DB queries (server-only)

lib/schemas/public-stats.ts              # Zod schemas for DB rows and computed output

components/public-stats/
├── CoreStatsGrid.tsx                     # Total, resolved, pending, rate, avg time, users
├── TrendPanels.tsx                       # MonthlyTrendPanel + EmergencyPanel
├── CategoryCharts.tsx                    # ParentCategoryBreakdown + TopCategoriesChart
└── GeoCharts.tsx                         # DivisionChart + DistrictChart + UpazilaChart
```

---

## Data Flow

```
page.tsx (Server Component)
  → getPublicStats() [actions.ts]
    → Promise.all([
        fetchAllReports(),         ← reports table, selected columns only
        fetchThisMonthReports(),   ← reports filtered by current month start
        fetchLastMonthReports(),   ← reports filtered by last month range
        fetchTotalUsers(),         ← profiles count (exact)
      ])
    → all 4 queries run in parallel
    → aggregation computed in memory (category counts, geo counts, resolution time)
    → PublicStatsSchema.safeParse() validates final shape
    → returns PublicStats
  → stats passed as props to UI components
```

---

## Caching

```ts
export const revalidate = 300; // 5 minutes
```

The page is statically generated and revalidated every 5 minutes via Next.js ISR. No per-request DB hits — the aggregation runs once and the result is cached.

---

## Aggregation Logic (`actions.ts`)

All computation happens in memory after fetching raw rows. Nothing is computed in SQL.

### Core counts

| Metric               | How calculated                                                          |
| -------------------- | ----------------------------------------------------------------------- |
| `total`              | `reports.length`                                                        |
| `resolved`           | `status === "resolved"`                                                 |
| `pending`            | status in `{ pending, ai_verified, assigned, in_progress }`             |
| `emergency`          | `is_emergency === true`                                                 |
| `resolutionRate`     | `Math.round((resolved / total) * 100)`                                  |
| `avgResolutionHours` | Average of `(resolved_at - created_at)` in hours, resolved reports only |

### Monthly trend

| Metric              | How calculated                                                        |
| ------------------- | --------------------------------------------------------------------- |
| `thisMonthTotal`    | Count of this month's reports                                         |
| `thisMonthResolved` | This month's reports where `status === "resolved"`                    |
| `resolutionTrend`   | `((thisMonthResolved - lastMonthResolved) / lastMonthResolved) * 100` |

### Category aggregation

Sub-categories are grouped into 6 parent buckets using `getParent()`:

| Parent        | Examples                                         |
| ------------- | ------------------------------------------------ |
| `crime`       | murder, robbery, theft, assault, fraud…          |
| `urban`       | road_damage, drainage, garbage, water_supply…    |
| `emergency`   | fire, flood, accident, building_collapse…        |
| `health`      | health_hazard, epidemic, hospital_issue…         |
| `environment` | air_pollution, water_pollution, noise_pollution… |
| `power`       | power_outage, power_other                        |

Top 10 sub-categories by count are returned as `topCategories`.

### Geographic aggregation

- `topDivisions` — all divisions, sorted by total count (no slice)
- `topDistricts` — top 10 districts by total count
- `topUpazilas` — top 10 upazilas by count

---

## Queries (`lib/queries/public-stats/index.ts`)

All queries are **server-only** (`import "server-only"`). Each query:

- Selects only the columns needed (no `select *`)
- Validates the response with Zod before returning
- Throws a Bengali user-safe error string on failure — raw Supabase errors are never exposed to callers

| Function                  | Table      | Filter                                              | Returns        |
| ------------------------- | ---------- | --------------------------------------------------- | -------------- |
| `fetchAllReports()`       | `reports`  | none                                                | `ReportRow[]`  |
| `fetchThisMonthReports()` | `reports`  | `created_at >= thisMonthStart`                      | `MonthlyRow[]` |
| `fetchLastMonthReports()` | `reports`  | `created_at >= lastMonthStart AND < thisMonthStart` | `MonthlyRow[]` |
| `fetchTotalUsers()`       | `profiles` | none                                                | `number`       |

Month boundaries are computed once per request via `getMonthBounds()` using `new Date()` — all comparisons use ISO strings.

---

## Schemas (`lib/schemas/public-stats.ts`)

Two layers of schemas:

**Raw DB row schemas** — validate what comes back from Supabase:

| Schema             | Used by                                              |
| ------------------ | ---------------------------------------------------- |
| `ReportRowSchema`  | `fetchAllReports()`                                  |
| `MonthlyRowSchema` | `fetchThisMonthReports()`, `fetchLastMonthReports()` |

`ReportRowSchema` uses `Constants.public.Enums.report_status` and `report_category` from `database.types.ts` to enforce that only known enum values are accepted.

**Output schemas** — validate the final aggregated shape before returning from `getPublicStats()`:

| Schema               | Description                                              |
| -------------------- | -------------------------------------------------------- |
| `PublicStatsSchema`  | Full stats object passed to the page                     |
| `DivisionStatSchema` | `{ name, total, resolved }`                              |
| `DistrictStatSchema` | `{ name, total, resolved }`                              |
| `CategoryStatSchema` | `{ key, count }` — used for both categories and upazilas |

If `PublicStatsSchema.safeParse()` fails, `getPublicStats()` logs the Zod error and throws a user-safe Bengali error.

---

## No Authentication Required

This page is listed in the middleware's `publicPaths` array — it's accessible without login. No user data is exposed; all stats are aggregated totals only.

---

## Dependencies

| Package         | Used for                                                          |
| --------------- | ----------------------------------------------------------------- |
| `zod`           | Row and output validation                                         |
| `@supabase/ssr` | `createClient()` for DB queries                                   |
| `server-only`   | Prevents query functions from being imported in client components |
