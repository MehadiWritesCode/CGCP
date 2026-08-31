# Report PDF Export

Lets a citizen download a single report as a formatted PDF (`report/[id]/pdf`), separate from the on-screen report detail page documented in `DASHBOARD.md`.

## Files covered

- `app/(citizen)/report/[id]/pdf/route.tsx` — the route handler
- `lib/pdf/GenerateReportPdf.tsx` — HTML → PDF rendering via Puppeteer
- `lib/pdf/ReportPdfTemplate.tsx` — builds the actual HTML document
- `lib/pdf/browser.ts` — Puppeteer browser instance management
- `lib/pdf/fonts.ts` — embeds a Bengali font into the PDF

## Flow

`GET /report/[id]/pdf`:

1. Reuses `getReportDetail(id)` from `lib/queries/citizen/report-details` — the same data-loading function the on-screen report detail page uses, so auth/ownership checks and error cases (`UNAUTHORIZED`, `NOT_FOUND`, `PARSE_ERROR`) are consistent between the two.
2. `buildReportHtml({ report, generatedAt })` renders a full standalone HTML string (not React SSR — a plain HTML template function).
3. `generateReportPdfHtml(html)` launches (or reuses) a Puppeteer browser, opens a page, sets the HTML as content, waits for `networkidle0`, and calls `page.pdf()` with A4 format and 15–20mm margins.
4. Response is streamed back as `application/pdf` with `Content-Disposition: attachment`, filename `cgcp-report-<first 8 chars of id>.pdf`, and explicit no-cache headers (makes sense — this reflects live report state, shouldn't be cached).

Route config: `runtime = "nodejs"`, `dynamic = "force-dynamic"`, `maxDuration = 60` — Puppeteer needs the Node runtime (not Edge) and generation can be slow, hence the extended timeout.

## Browser management (`lib/pdf/browser.ts`)

Environment-aware, not just "use puppeteer everywhere":

- **Production / Vercel** (`NODE_ENV === "production"` or `VERCEL` env var set): uses `@sparticuz/chromium` + `puppeteer-core` — a slimmed-down Chromium binary built for serverless environments, since a full Puppeteer install is too large for a typical serverless function bundle.
- **Local dev**: uses the full `puppeteer` package (bundles its own Chromium) with `--no-sandbox --disable-setuid-sandbox` args.

A single browser instance is cached at module scope (`browserInstance`) and reused across requests as long as it's still `.connected`; a `disconnected` listener clears the cache so a crashed browser gets relaunched on the next request rather than serving from a dead reference. There's a `launchPromise` guard too, so concurrent requests during a cold start don't each try to launch their own browser.

## Bengali font embedding (`lib/pdf/fonts.ts`)

Puppeteer's headless Chromium doesn't reliably have Bengali fonts installed in a serverless environment, so `getBengaliFontFaceCss()` reads `public/fonts/NotoSansBengali-Regular.ttf` off disk, base64-encodes it, and injects it as a `@font-face` data URI directly into the HTML `<style>` block — guaranteeing the glyphs render regardless of what fonts exist on the host. The result is cached in a module-level variable after the first read.

## Notes

- Both the on-screen report detail page and this PDF route independently call `getReportDetail` — no cross-caching between them, so viewing then downloading means the data is fetched twice. Not a bug, just worth knowing if optimizing.
- This is the only place in the codebase using Puppeteer/headless Chromium — if the `@sparticuz/chromium` version drifts out of sync with the Chromium version Vercel's Node runtime expects, this is usually the first thing that breaks after a platform/runtime upgrade.
- No equivalent PDF export exists yet for department or admin views (e.g. bulk-exporting multiple reports) — only the single-report citizen-facing route.
