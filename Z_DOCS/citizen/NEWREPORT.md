# New Report — Creation + AI Verification Pipeline

## Files covered

- `app/(citizen)/report/new/page.tsx` — page shell, loads citizen's saved location
- `app/(citizen)/report/new/actions/createReport.ts` — main server action, inserts the report + uploads media
- `app/(citizen)/report/new/actions/detectCategory.ts` — AI auto-categorization (Groq)
- `app/(citizen)/report/new/actions/verifyReport.ts` — full AI verification pipeline (text + image)
- `app/(citizen)/report/new/actions/duplicate.ts` — AI duplicate-report detection
- `components/citizen/report/new-report/NewReportForm.tsx` — the multi-field client form
- `lib/schemas/citizen/reportSchema.ts` — zod schema for report fields

## What it does

This is the core feature of the whole platform: a citizen submits an issue report (with photos/videos), and the system runs it through an automated AI pipeline that categorizes it, checks if it's genuine, checks for duplicates, verifies the images aren't faked, and finally auto-assigns it to the correct government department — all without a human in the loop for the happy path.

## Step-by-step flow

### 1. Form submission (`createReportAction`)

- Confirms the user is logged in (redirects to `/login` if not)
- Validates form fields with `reportSchema` (title, description, division/district/upazila/union — Bangladesh's administrative divisions, address, `is_anonymous`, `is_emergency`)
- Inserts a row into the `reports` table immediately, with `sub_category: "other"` as a **placeholder** — the real category gets filled in later by AI
- **Uploads media files first**, before running any AI checks — this matters because the image-verification step (Gemini) needs the uploaded image URLs to analyze
- Each uploaded file goes to Supabase Storage bucket `report-media`, path `{userId}/{reportId}/{uuid}.{ext}`, and a matching row is inserted into `report_media`
- Then calls `verifyReportAction()` to run the full AI pipeline (see below)
- Finally redirects to `/report/{id}` — the citizen sees their report immediately, even before AI verification technically finishes rendering (verification runs synchronously before the redirect, so by the time they land on the page, it's mostly done)

### 2. Category detection (`detectCategoryAction`)

- Sends the title + description (in Bengali) to **Groq** (`openai/gpt-oss-120b`)
- The AI must pick one category from a fixed whitelist of ~35 sub-categories, grouped into: Crime, Urban infrastructure, Emergency, Health, Environment, Power, and a catch-all `other`
- The prompt explicitly forces English category names back, even though the report itself is in Bengali
- Any category the AI returns that isn't in the whitelist gets silently forced to `"other"` — this guards against the AI hallucinating a category name that doesn't exist in the database enum
- If parsing fails entirely, falls back to `{ category: "other", confidence: 30 }`

### 3. Text verification (inside `verifyReportAction`, Step 1)

- Sends title, description, detected category, and district to Groq again
- Asks the AI to judge: is this a real, genuine civic issue, or spam/test/nonsense?
- Returns `is_genuine`, `confidence_score` (0–100), and a `verdict` string
- If Groq's JSON response fails to parse, defaults to `is_genuine: true, confidence_score: 70` — i.e., **fails open, not closed** (a report isn't blocked just because the AI response was malformed)

### 4. Duplicate detection (`checkDuplicateWithAI`, only runs if text passed)

- Looks for other **already-verified** reports in the same category, within 1km, submitted in the last 30 days
- Uses the Haversine formula (`calculateDistance`) to compute distance between lat/lng points
- If any nearby candidates exist, sends up to 8 of them to Groq alongside the new report, asking for a similarity score per candidate
- Similarity ≥ 70 → treated as a duplicate. The original report gets its `is_genuine` flipped to `false`, confidence dropped to 20, with a verdict explaining it matched an existing report
- There's a separate, simpler helper `getNearbyReports()` (0.5km radius, 7 days) that isn't used in this file directly — likely meant for a "nearby reports" UI feature elsewhere

### 5. Image verification (`verifyImageWithGemini`, Step 2 — only runs if text passed)

For each uploaded image:

- **Metadata analysis first** (`analyzeImageMetadata`, using the `exifr` library): checks for EXIF data, GPS tags, known editing-software signatures (Photoshop, GIMP, Lightroom, Canva), and suspicious gaps between "date taken" and "date modified" (>60 min is flagged)
- **Missing EXIF entirely is itself flagged as suspicious** — real phone camera photos almost always carry EXIF; a screenshot or re-saved/edited image often strips it
- Then the image (as base64) + the metadata findings get sent to **Google Gemini** (`gemini-3.6-flash`) with a detailed forensics prompt covering 4 checks:
  1. Deepfake/manipulation detection (unnatural blur, lighting inconsistency, cloned regions, AI-generated textures)
  2. Authenticity (does it look like a real phone photo vs. a staged/stock image?)
  3. Relevance (does the image actually match the claimed category?)
  4. Appropriateness (no graphic violence/nudity)
- If the image fetch or Gemini call fails outright, it does **not** fail open here — returns `isReal: false, confidence: 30`, forcing manual review rather than silently passing
- Each image's result is saved back to its own `report_media` row (`ai_verified`, `ai_confidence`, `ai_flags`)
- If **any** image fails, the whole report is marked not genuine, and the failure reasons from all failed images are joined into the verdict

### 6. Department assignment (Step 3–4)

- A fixed lookup table (`categoryToDept`) maps each of the ~35 categories to one of 5 department types: `police`, `urban_local`, `fire_service`, `health` — with `urban_local` as the catch-all for environment/power/other categories
- If the report passed all AI checks, the system looks up an active department of the matched type and auto-assigns the report to it (`status` becomes `"assigned"`)
- If AI rejected the report, `status` becomes `"ai_rejected"` and no department is assigned

### 7. Notification (Step 5)

- Regardless of outcome, the citizen gets an in-app notification: "Report Verified ✅" or "Report Rejected ❌", with the AI's verdict as the body text

## Design notes worth knowing

- **Two different "fail" philosophies coexist intentionally**: JSON parsing failures fail open (assume genuine, don't block a citizen over an AI hiccup), but actual image-fetch/API failures fail closed (assume suspicious, force manual review) — because a parsing glitch is an infrastructure problem, while a failed fetch could mean something's actually wrong with the image.
- All AI calls use `temperature: 0.1` — deliberately low, for consistent/deterministic-ish classification rather than creative variation.
- The entire pipeline (category → text check → duplicate check → image check → department match → notify) runs **synchronously in one request**, not as a background job. For a report with several images, this means the citizen's submit request stays open through multiple sequential AI API calls before it returns.
