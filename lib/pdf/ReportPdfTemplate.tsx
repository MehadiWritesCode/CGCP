/*
 * CGCP - Citizen-Government Connect Platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

// lib/pdf/ReportPdfTemplate.tsx
import path from "node:path";
import fs from "node:fs";
import type { ReportDetail } from "@/lib/schemas/citizen/report-details";
import {
  STATUS_CONFIG,
  CATEGORY_LABEL,
} from "@/components/citizen/report/report-details/constants";
import type { ReportCategory } from "@/lib/schemas/citizen/report-details";

// ── Font as base64 (embedded in <style> as @font-face) ─────────────────
let fontRegularBase64: string | null = null;
let fontBoldBase64: string | null = null;

function getFontBase64(weight: "regular" | "bold"): string {
  const cacheVar = weight === "regular" ? fontRegularBase64 : fontBoldBase64;
  if (cacheVar) return cacheVar;

  try {
    // Regular font সবসময় load করুন (Bold না পেলেও)
    const fileName = "NotoSansBengali-Regular.ttf";
    const fontPath = path.join(process.cwd(), "public/fonts", fileName);

    if (!fs.existsSync(fontPath)) {
      console.warn(`[Font Error] Font file not found at: ${fontPath}`);
      return "";
    }

    const buffer = fs.readFileSync(fontPath);
    const base64 = buffer.toString("base64");

    // Cache করুন
    if (weight === "regular") fontRegularBase64 = base64;
    else fontBoldBase64 = base64;

    return base64;
  } catch (err) {
    console.warn(`[Font Error] Could not load font`, err);
    return "";
  }
}

// ── Logo as base64 ────────────────────────────────────────────────────
let logoBase64Cache: string | null = null;

function getLogoBase64(): string | null {
  if (logoBase64Cache) return logoBase64Cache;
  try {
    const logoPath = path.join(process.cwd(), "public/logo.png");
    if (fs.existsSync(logoPath)) {
      const buffer = fs.readFileSync(logoPath);
      logoBase64Cache = `data:image/png;base64,${buffer.toString("base64")}`;
      return logoBase64Cache;
    }
    console.warn(`[Logo Warning] Logo not found at ${logoPath}`);
    return null;
  } catch (err) {
    console.warn("[Logo Error]", err);
    return null;
  }
}

// ── Helpers ──────────────────────────────────────────────────────────────
function formatDateTime(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleString("bn-BD", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function locationLine(report: ReportDetail): string {
  const parts = [
    report.address,
    report.upazila,
    report.district,
    report.division,
  ].filter(Boolean);
  return parts.length > 0 ? parts.join(", ") : "উল্লেখ নেই";
}

function statusBadgeColor(status: ReportDetail["status"]): {
  bg: string;
  color: string;
} {
  const map: Record<string, { bg: string; color: string }> = {
    pending: { bg: "#fef9c3", color: "#a16207" },
    ai_verified: { bg: "#dbeafe", color: "#1d4ed8" },
    ai_rejected: { bg: "#fee2e2", color: "#b91c1c" },
    assigned: { bg: "#ede9fe", color: "#6d28d9" },
    in_progress: { bg: "#ffedd5", color: "#c2410c" },
    resolved: { bg: "#dcfce7", color: "#15803d" },
    closed: { bg: "#f3f4f6", color: "#4b5563" },
    reopened: { bg: "#fee2e2", color: "#b91c1c" },
  };
  return map[status] ?? { bg: "#f3f4f6", color: "#4b5563" };
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// ── Main export: builds full HTML string for Puppeteer ─────────────────
interface BuildReportHtmlOptions {
  report: ReportDetail;
  generatedAt: string;
}

export function buildReportHtml({
  report,
  generatedAt,
}: BuildReportHtmlOptions): string {
  const statusInfo = STATUS_CONFIG[report.status];
  const statusColor = statusBadgeColor(report.status);
  const categoryLabel = report.sub_category
    ? (CATEGORY_LABEL[report.sub_category as ReportCategory] ??
      report.sub_category)
    : "অনির্ধারিত";

  const images = report.report_media.filter((m) => m.media_type === "image");
  const publicUpdates = report.report_updates.filter((u) => u.is_public);
  const logoUrl = getLogoBase64();
  const fontRegular = getFontBase64("regular");
  const fontBold = getFontBase64("bold");

  const logoHtml = logoUrl
    ? `<img src="${logoUrl}" class="logo" />`
    : `<div class="logo logo-fallback"></div>`;

  const badgesHtml = `
    <span class="badge" style="background:${statusColor.bg};color:${statusColor.color}">
      ${escapeHtml(statusInfo?.label ?? report.status)}
    </span>
    <span class="badge" style="background:#f3f4f6;color:#374151">
      ${escapeHtml(categoryLabel)}
    </span>
    ${
      report.is_emergency
        ? `<span class="badge" style="background:#fee2e2;color:#b91c1c">জরুরি</span>`
        : ""
    }
    ${
      report.is_anonymous
        ? `<span class="badge" style="background:#f3f4f6;color:#374151">বেনামী</span>`
        : ""
    }
  `;

  const departmentRow = report.departments
    ? `
      <div class="row">
        <div class="label">নিযুক্ত বিভাগ</div>
        <div class="value">${escapeHtml(report.departments.name)}${
          report.departments.head_phone
            ? ` (${escapeHtml(report.departments.head_phone)})`
            : ""
        }</div>
      </div>`
    : "";

  const resolutionSection = report.resolution_note
    ? `
    <div class="section">
      <div class="section-title">সমাধান নোট</div>
      <div class="card">
        <p class="body-text">${escapeHtml(report.resolution_note)}</p>
        ${
          report.resolved_at
            ? `<div class="meta-text" style="margin-top:6px">সমাধান হয়েছে: ${formatDateTime(report.resolved_at)}</div>`
            : ""
        }
      </div>
    </div>`
    : "";

  const imagesSection =
    images.length > 0
      ? `
    <div class="section" style="break-inside: avoid;">
      <div class="section-title">
        সংযুক্ত ছবি (${images.length}${
          report.report_media.length > images.length
            ? " — ভিডিও বাদ দেওয়া হয়েছে"
            : ""
        })
      </div>
      <div class="media-grid">
        ${images
          .map(
            (media) =>
              `<img src="${escapeHtml(media.public_url)}" class="media-image" />`,
          )
          .join("")}
      </div>
    </div>`
      : "";

  const timelineSection =
    publicUpdates.length > 0
      ? `
    <div class="section">
      <div class="section-title">সময়রেখা</div>
      <div class="card">
        ${publicUpdates
          .map((update) => {
            const s = STATUS_CONFIG[update.new_status];
            return `
            <div class="timeline-item">
              <div class="timeline-dot"></div>
              <div class="timeline-content">
                <div class="timeline-status">${escapeHtml(s?.label ?? update.new_status)}</div>
                <div class="timeline-meta">${formatDateTime(update.created_at)}${
                  update.updated_by?.full_name
                    ? ` · ${escapeHtml(update.updated_by.full_name)}`
                    : ""
                }</div>
                ${
                  update.note
                    ? `<div class="timeline-note">${escapeHtml(update.note)}</div>`
                    : ""
                }
              </div>
            </div>`;
          })
          .join("")}
      </div>
    </div>`
      : "";

  return `<!DOCTYPE html>
<html lang="bn">
<head>
<meta charset="UTF-8" />
<style>
  @font-face {
  font-family: 'NotoSansBengali';
  src: url(data:font/ttf;base64,${fontRegular}) format('truetype');
  font-weight: normal;
}
@font-face {
  font-family: 'NotoSansBengali';
  src: url(data:font/ttf;base64,${fontRegular}) format('truetype');
  font-weight: bold;
  font-synthesis: weight;
}

  * { box-sizing: border-box; }

  body {
    font-family: 'NotoSansBengali', sans-serif;
    font-size: 10pt;
    color: #1f2937;
    line-height: 1.6;
    margin: 0;
    padding: 0;
  }

  .page {
    padding: 10mm 0;
  }

  .header-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 2px solid #16a34a;
    padding-bottom: 10px;
    margin-bottom: 16px;
  }

  .brand-group {
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .logo {
    width: 36px;
    height: 36px;
    object-fit: contain;
  }

  .logo-fallback {
    background: #e5e7eb;
    border-radius: 4px;
  }

  .brand {
    font-size: 14pt;
    font-weight: bold;
    color: #16a34a;
    margin: 0;
  }

  .brand-sub {
    font-size: 8pt;
    color: #6b7280;
    margin-top: 2px;
  }

  .meta-block {
    text-align: right;
  }

  .meta-text {
    font-size: 8pt;
    color: #6b7280;
  }

  .title {
    font-size: 16pt;
    font-weight: bold;
    margin: 0 0 6px 0;
  }

  .badge-row {
    display: flex;
    gap: 6px;
    flex-wrap: wrap;
    margin-bottom: 14px;
  }

  .badge {
    font-size: 9pt;
    padding: 3px 8px;
    border-radius: 3px;
    display: inline-block;
  }

  .section {
    margin-bottom: 14px;
  }

  .section-title {
    font-size: 11pt;
    font-weight: bold;
    margin-bottom: 6px;
    color: #111827;
  }

  .card {
    border: 1px solid #e5e7eb;
    border-radius: 4px;
    padding: 10px;
  }

  .body-text {
    font-size: 10pt;
    line-height: 1.5;
    color: #374151;
    margin: 0;
    white-space: pre-wrap;
  }

  .row {
    display: flex;
    margin-bottom: 4px;
    flex-wrap: wrap;
  }

  .label {
    width: 110px;
    font-size: 9pt;
    color: #6b7280;
    font-weight: bold;
    flex-shrink: 0;
  }

  .value {
    flex: 1;
    font-size: 9pt;
    color: #111827;
  }

  .media-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .media-image {
    width: 150px;
    height: 110px;
    object-fit: cover;
    border-radius: 4px;
    border: 1px solid #e5e7eb;
  }

  .timeline-item {
    display: flex;
    margin-bottom: 8px;
  }

  .timeline-dot {
    width: 6px;
    height: 6px;
    min-width: 6px;
    border-radius: 3px;
    background: #16a34a;
    margin-top: 5px;
    margin-right: 8px;
  }

  .timeline-status {
    font-size: 9pt;
    font-weight: bold;
  }

  .timeline-meta {
    font-size: 8pt;
    color: #6b7280;
    margin-top: 1px;
  }

  .timeline-note {
    font-size: 9pt;
    color: #374151;
    margin-top: 2px;
  }

  .footer {
    margin-top: 20px;
    border-top: 1px solid #e5e7eb;
    padding-top: 8px;
    display: flex;
    justify-content: space-between;
    font-size: 7pt;
    color: #9ca3af;
  }
</style>
</head>
<body>
  <div class="page">
    <div class="header-row">
      <div class="brand-group">
        ${logoHtml}
        <div>
          <p class="brand">CGCP</p>
          <div class="brand-sub">নাগরিক-সরকার সংযোগ প্ল্যাটফর্ম</div>
        </div>
      </div>
      <div class="meta-block">
        <div class="meta-text">রিপোর্ট আইডি: ${escapeHtml(report.id)}</div>
        <div class="meta-text">তৈরি হয়েছে: ${formatDateTime(generatedAt)}</div>
      </div>
    </div>

    <h1 class="title">${escapeHtml(report.title)}</h1>
    <div class="badge-row">${badgesHtml}</div>

    <div class="section">
      <div class="card">
        <div class="row">
          <div class="label">জমাদানের সময়</div>
          <div class="value">${formatDateTime(report.created_at)}</div>
        </div>
        <div class="row">
          <div class="label">সর্বশেষ আপডেট</div>
          <div class="value">${formatDateTime(report.updated_at)}</div>
        </div>
        <div class="row">
          <div class="label">অবস্থান</div>
          <div class="value">${escapeHtml(locationLine(report))}</div>
        </div>
        ${departmentRow}
        <div class="row">
          <div class="label">ভোট / দেখা হয়েছে</div>
          <div class="value">${report.upvote_count} আপভোট · ${report.view_count} বার দেখা হয়েছে</div>
        </div>
      </div>
    </div>

    <div class="section">
      <div class="section-title">বিবরণ</div>
      <div class="card">
        <p class="body-text">${escapeHtml(report.description)}</p>
      </div>
    </div>

    ${resolutionSection}
    ${imagesSection}
    ${timelineSection}

    <div class="footer">
      <span>এই ডকুমেন্টটি CGCP প্ল্যাটফর্ম থেকে স্বয়ংক্রিয়ভাবে তৈরি করা হয়েছে।</span>
    </div>
  </div>
</body>
</html>`;
}
