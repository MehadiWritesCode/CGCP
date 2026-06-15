# New Report Module

Allows authenticated citizens to submit civic issue reports with category selection, location, optional media, and AI verification — all in a single multi-section form.

---

## Files

```
app/(citizen)/report/new/
├── page.tsx                                  # Fetches profile, renders NewReportForm
└── actions/
    ├── createReport.ts                       # Server action: validate, insert, trigger AI, upload media
    └── verifyReport.ts                       # Server action: AI verification (Groq + Gemini)

components/citizen/report/new-report/
├── NewReportForm.tsx                         # Root form component — state, progress bar, submit
├── CategorySection.tsx                       # Parent + sub-category picker
├── LocationSection.tsx                       # Division→District→Upazila→Union dropdowns + GPS
├── MediaSection.tsx                          # Image/video upload with preview
├── DescriptionSection.tsx                    # Title + description fields
└── ToggleRow.tsx                             # Reusable toggle for emergency + anonymous flags

lib/schemas/citizen/reportSchema.ts           # Zod schema + ReportFormData type
lib/queries/citizen/profile.ts                # getMyProfile() — fetches profile for location pre-fill
```

---

## Flow

```
page.tsx (Server Component)
  → getMyProfile() — fetches citizen's saved location for pre-fill
  → renders <NewReportForm profileLocation={profile} />

NewReportForm (Client Component)
  → user fills: category → description → location → media → toggles
  → progress bar updates as sections are completed (0–3 filled)
  → onSubmit: builds FormData, calls createReportAction()

createReportAction() (Server Action)
  → auth check → redirect /login if no user
  → Zod validation → return field errors on failure
  → supabase INSERT into reports table
  → verifyReportAction() called immediately (AI verification)
  → media files uploaded to Supabase Storage → report_media rows inserted
  → redirect to /report/:id on success
```

---

## AI Verification (`verifyReport.ts`)

Runs automatically after every report insert. Two-stage pipeline:

### Stage 1 — Text verification (Groq)

- Model: `llama-3.3-70b-versatile`
- Sends title, description, category, district
- Returns `{ is_genuine, confidence_score, verdict }`
- Temperature `0.1` for deterministic results
- Falls back to `{ is_genuine: true, confidence_score: 70 }` on JSON parse failure

### Stage 2 — Image verification (Gemini) — only if text passed

- Model: `gemini-2.0-flash`
- Each image is fetched, converted to base64, sent inline
- Checks: real vs AI-generated, relevant to category, appropriate content
- Returns `{ isReal, isRelevant, isAppropriate, confidence, reason, flags }`
- Each image result is saved back to `report_media` (`ai_verified`, `ai_confidence`, `ai_flags`)
- If any image fails → `is_genuine` set to `false`, confidence lowered

### Stage 3 — Department assignment

- `categoryToDept` map matches the report's sub-category to a department type
- Queries `departments` table for an active department of that type
- If found and report is genuine → `status = "assigned"`, `assigned_dept_id` set
- If genuine but no dept found → `status = "ai_verified"`
- If not genuine → `status = "ai_rejected"`

### Stage 4 — Citizen notification

- Inserts into `notifications` table for the report's `citizen_id`
- Type: `report_verified` (✅) or `report_updated` (❌)

**Fallback behavior:** If Gemini image fetch fails or returns unparseable JSON, a default pass result is used — the report is not rejected due to a verification service outage.

---

## Form Sections

### CategorySection

- Two-level selection: parent category → sub-category
- Parent categories come from `lib/constants/categories` with icon + color config
- Sub-categories are shown only after a parent is selected
- Both fields are hidden `<input type="hidden">` registered with react-hook-form
- Color scheme per parent defined in `colorMap`

### LocationSection

- Cascading dropdowns: Division → District → Upazila → Union/Ward
- Powered by `useLocationDropdowns` hook — filters options based on parent selection
- **Profile pre-fill:** "প্রোফাইলের ঠিকানা ব্যবহার করুন" button appears if `profileLocation` is available — calls `hydrateFromLocation()` to sync dropdown state
- **GPS:** `navigator.geolocation.getCurrentPosition()` with 10s timeout — stores `{ lat, lng }` in parent state, appended to FormData separately (not part of Zod schema)
- GPS errors are mapped to specific Bengali messages by error code (1=permission, 2=unavailable, 3=timeout)

### MediaSection

- Max 5 files, max 20MB each — validated before adding to state
- `MediaFile` type: `{ file: File, preview: string, type: "image" | "video" }`
- Preview URLs created with `URL.createObjectURL()` and revoked on removal
- Files held in `NewReportForm` state, appended to FormData as `media[]` on submit
- Upload happens in `createReportAction` after report insert — each file gets a UUID path: `userId/reportId/uuid.ext`

### ToggleRow

- Used for both "জরুরি রিপোর্ট" (emergency) and "পরিচয় গোপন রাখুন" (anonymous)
- Active color is configurable per instance via `activeColor` prop

---

## Progress Bar

Tracks 3 sections — fills proportionally as each section is completed:

| Section     | Complete when                                                         |
| ----------- | --------------------------------------------------------------------- |
| Category    | `parent_category` AND `category` both set                             |
| Description | `title` AND `description` both set                                    |
| Location    | `division`, `district`, `upazila`, `union_or_ward`, `address` all set |

---

## Validation (`reportSchema.ts`)

| Field             | Rule                                         |
| ----------------- | -------------------------------------------- |
| `title`           | Min 5, max 150 characters                    |
| `description`     | Min 20 characters                            |
| `parent_category` | Non-empty string                             |
| `category`        | Must be a valid `report_category` enum value |
| `division`        | Required                                     |
| `district`        | Required                                     |
| `upazila`         | Required                                     |
| `union_or_ward`   | Required                                     |
| `address`         | Required                                     |
| `is_anonymous`    | Boolean, default `false`                     |
| `is_emergency`    | Boolean, default `false`                     |

`latitude`, `longitude`, and media files are **not** part of the Zod schema — they are appended to FormData separately after validation.

---

## Media Storage

Files are uploaded to the `report-media` Supabase Storage bucket:

```
report-media/
└── {userId}/
    └── {reportId}/
        └── {uuid}.{ext}
```

Upload errors per file are silently skipped — a failed media upload does not fail the whole report submission.

---

## Environment Variables

| Variable         | Description                                  |
| ---------------- | -------------------------------------------- |
| `GROQ_API_KEY`   | Groq API key for text verification           |
| `GEMINI_API_KEY` | Google Gemini API key for image verification |

---

## Dependencies

| Package                            | Used for                                                |
| ---------------------------------- | ------------------------------------------------------- |
| `react-hook-form` + `FormProvider` | Form state shared across section components via context |
| `@hookform/resolvers/zod`          | Zod integration                                         |
| `zod`                              | Validation schema                                       |
| `groq-sdk`                         | Groq LLM for text verification                          |
| `@google/generative-ai`            | Gemini for image verification                           |
| `uuid`                             | Unique storage paths for media files                    |
| `sonner`                           | Toast notifications                                     |
| `@supabase/ssr`                    | Server-side Supabase client                             |
