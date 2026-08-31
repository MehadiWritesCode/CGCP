# Citizen Services — Complaints, Price Watch, Emergency, Hospital Finder

## Files covered
- `app/(citizen)/services/complaints/page.tsx` + `actions.ts` — complaints against a department
- `app/services/bazar-dor/page.tsx` — market price comparison tool
- `app/services/emergency/page.tsx` — static emergency contact directory
- `app/services/hospitals/page.tsx` + `actions.ts` — hospital finder

These are secondary "extra tools" bundled into the platform, separate from the core report → verify → assign flow.

## Complaints (`/services/complaints`)
Lets a citizen file a complaint **about how a department handled something** — different from a regular issue report:
- Loads (in parallel) the citizen's name, all active departments, the citizen's own complaint history, and their last 20 reports (so a complaint can optionally be linked to a specific report)
- `createComplaintAction` inserts into the `complaints` table with `subject`, `body`, optional `against_dept_id`, optional `report_id`
- No zod schema visible in the server action itself — validation appears to happen client-side in `ComplaintForm` before this action is called
- After insert, calls `revalidatePath("(citizen)/services/complaints")`

## Bazar Dor / Price Watch (`/services/bazar-dor`)
- Read-only public data view — pulls from a `bazar_dor` table (item name, category, average/min/max price, unit, district, date)
- `export const revalidate = 300` — this page is cached for 5 minutes (unlike the user-specific pages elsewhere, which explicitly disable caching), since price data is shared/public and doesn't change per-request
- Renders into a `DistrictPriceMap` component — likely a map/table visualization by district
- On a Supabase error, it doesn't crash — falls back to an empty item list

## Emergency Contacts (`/services/emergency`)
- A fully static page — no database calls at all
- Just a hardcoded, categorized list of Bangladesh emergency numbers (999 national emergency, 16110 health helpline, 333 national helpline, etc.), grouped by category with icons

## Hospital Finder (`/services/hospitals`)
- Paginated search (`PAGE_SIZE = 20`) over a hospitals table, with several filter modes:
  - Text search
  - `emergencyOnly` — hospitals with emergency services
  - `nearbyOnly` — uses a Postgres RPC function `nearby_hospitals(user_lat, user_lng)` for geo-distance search rather than fetching everything and filtering in JS (unlike the duplicate-report distance check in `report/new`, which does compute distance client/server-side in JS)
  - `favoritesOnly` — filters to a citizen's saved favorite hospitals (passed in as an ID list)
- Returns hospital details including bed count, phone, emergency phone, and coordinates

## Notes
- These four tools have noticeably different caching/architecture strategies suited to their data: complaints (private, always fresh), bazar-dor (public, 5-min cache), emergency (fully static, no data layer), hospitals (paginated + PostGIS-style RPC for geo search). Worth keeping in mind if extending any of them — the caching pattern isn't uniform across the app, it's chosen per use case.
- **`app/services/layout.tsx`** (the shared header for all `/services/*` pages) has a `routeMeta` entry for `/services/exam-results` ("পরীক্ষার ফলাফল") — matching the "Exam result checker" feature listed in the main `README.md` — but no `app/services/exam-results/` folder exists yet. Currently this is a dead route: the header would render correctly if visited, but there's no `page.tsx` behind it, so it 404s. Treat as a known gap, not a bug to hunt for elsewhere.
- The weather widget (`components/services/weather/`) is a related but separate case — fully built, not just missing a route. See `Z_DOCS/services/WEATHER.md`.
