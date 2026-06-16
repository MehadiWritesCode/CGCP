# New Report Module

Allows authenticated citizens to submit civic issue reports with category selection, location, optional media, and AI verification — all in a single multi-section form.

---

## Files

```
app/(citizen)/report/new/
├── page.tsx                                  # Fetches profile, renders NewReportForm
└── actions/
    ├── createReport.ts                       # Server action: validate, insert, trigger AI, upload media
    └── verifyReport.ts                       # Server action: AI verification (Groq + Gemini + EXIF)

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
  → media files uploaded to Supabase Storage → report_media rows inserted
  → verifyReportAction() called after media upload (so images exist in DB before verification)
  → redirect to /report/:id on success
```

> **Important:** Media is uploaded **before** `verifyReportAction()` is called so that image URLs are available in the `report_media` table when Gemini fetches them for verification.

---

## AI Verification (`verifyReport.ts`)

Runs automatically after every report insert. Three-stage pipeline:

### Stage 1 — Text verification (Groq)

- Model: `llama-3.3-70b-versatile`
- Sends title, description, category, district
- Returns `{ is_genuine, confidence_score, verdict }`
- Temperature `0.1` for deterministic results
- Falls back to `{ is_genuine: true, confidence_score: 70 }` on JSON parse failure

### Stage 2 — Deepfake + image verification (Gemini + EXIF) — only if text passed

Two sub-steps run for every image attached to the report:

#### 2a — EXIF metadata analysis (`analyzeImageMetadata`)

Before sending to Gemini, the raw image buffer is parsed with `exifr` to extract hidden metadata:

| Check         | What it detects                                                                                          |
| ------------- | -------------------------------------------------------------------------------------------------------- |
| Missing EXIF  | Screenshot or heavily edited image — no camera metadata at all                                           |
| Software tag  | Photoshop, GIMP, Lightroom, Canva edits leave their name in metadata                                     |
| Date mismatch | If `DateTimeOriginal` and `DateTime` differ by more than 60 minutes, the file was modified after capture |
| GPS presence  | Recorded for context; used later for location plausibility checks                                        |

Suspicious metadata findings are passed to Gemini as context and lower the final confidence score.

#### 2b — Gemini visual forensics (`verifyImageWithGemini`)

- Model: `gemini-2.0-flash`
- Each image is fetched, converted to base64, sent inline
- Prompt asks Gemini to perform four checks:

| Check                   | What Gemini looks for                                                                                     |
| ----------------------- | --------------------------------------------------------------------------------------------------------- |
| Deepfake / manipulation | Unnatural edge blur, lighting inconsistency, cloned regions, AI-generated textures, morphed faces         |
| Authenticity            | Does the scene look genuinely captured vs staged? Are compression artifacts typical of a phone photo?     |
| Relevance               | Does the image clearly show the reported category issue? Could it be from a different country or context? |
| Appropriateness         | No graphic violence, nudity, or offensive content                                                         |

- Returns `{ isReal, isRelevant, isAppropriate, confidence, reason, flags, manipulationScore }`
- `manipulationScore` is 0–100 (0 = definitely real, 100 = definitely fake)
- Image is marked as failed if `manipulationScore ≥ 60` OR metadata is suspicious OR Gemini says not real/relevant/appropriate

#### 2c — Flag merging and confidence adjustment

- Gemini flags and EXIF metadata flags are merged and deduplicated
- Confidence is lowered if metadata is suspicious (`min(confidence, 50)`) or manipulation score is high (`min(confidence, 45)`)
- All per-image results are saved back to `report_media` (`ai_verified`, `ai_confidence`, `ai_flags`)
- If any image fails → `is_genuine` set to `false`, overall confidence lowered

**Possible flags:** `ai_generated`, `photoshopped`, `cloned_region`, `lighting_inconsistency`, `irrelevant`, `inappropriate`, `staged`, `wrong_location`, `internet_image`, `no_exif_data`, `edited_with_software`, `date_modified_after_capture`

### Stage 3 — Department assignment

- `categoryToDept` map matches the report's sub-category to a department type
- Queries `departments` table for an active department of that type
- If found and report is genuine → `status = "assigned"`, `assigned_dept_id` set
- If genuine but no dept found → `status = "ai_verified"`
- If not genuine → `status = "ai_rejected"`

### Stage 4 — Citizen notification

- Inserts into `notifications` table for the report's `citizen_id`
- Type: `report_verified` (✅) or `report_updated` (❌)

**Fallback behavior:** If Gemini image fetch fails or returns unparseable JSON, a default pass result is used — the report is not rejected due to a verification service outage. EXIF parse failures also return a neutral result for the same reason.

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
- Upload happens in `createReportAction` **before** AI verification — each file gets a UUID path: `userId/reportId/uuid.ext`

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

| Variable         | Description                                          |
| ---------------- | ---------------------------------------------------- |
| `GROQ_API_KEY`   | Groq API key for text verification                   |
| `GEMINI_API_KEY` | Google Gemini API key for image + deepfake detection |

---

## Dependencies

| Package                            | Used for                                                |
| ---------------------------------- | ------------------------------------------------------- |
| `react-hook-form` + `FormProvider` | Form state shared across section components via context |
| `@hookform/resolvers/zod`          | Zod integration                                         |
| `zod`                              | Validation schema                                       |
| `groq-sdk`                         | Groq LLM for text verification                          |
| `@google/generative-ai`            | Gemini for image verification and deepfake detection    |
| `exifr`                            | EXIF metadata extraction for manipulation detection     |
| `uuid`                             | Unique storage paths for media files                    |
| `sonner`                           | Toast notifications                                     |
| `@supabase/ssr`                    | Server-side Supabase client                             |
