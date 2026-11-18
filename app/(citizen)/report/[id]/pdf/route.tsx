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

// app/(citizen)/report/[id]/pdf/route.tsx
import { NextResponse, type NextRequest } from "next/server";
import { getReportDetail } from "@/lib/queries/citizen/report-details";
import { buildReportHtml } from "@/lib/pdf/ReportPdfTemplate";
import { generateReportPdfHtml } from "@/lib/pdf/GenerateReportPdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 60;

interface RouteParams {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, { params }: RouteParams) {
  const { id } = await params;

  if (!id || typeof id !== "string") {
    return NextResponse.json({ error: "অবৈধ রিপোর্ট আইডি।" }, { status: 400 });
  }

  try {
    const result = await getReportDetail(id);

    if (result.error === "UNAUTHORIZED") {
      return NextResponse.json({ error: "লগইন প্রয়োজন।" }, { status: 401 });
    }

    if (result.error === "NOT_FOUND" || result.error === "PARSE_ERROR") {
      return NextResponse.json(
        { error: "রিপোর্টটি পাওয়া যায়নি।" },
        { status: 404 },
      );
    }

    if (!result.data) {
      return NextResponse.json(
        { error: "রিপোর্ট ডেটা পাওয়া যায়নি।" },
        { status: 500 },
      );
    }

    const report = result.data;
    const generatedAt = new Date().toISOString();

    // Build HTML string, then render it to PDF via Puppeteer
    const html = buildReportHtml({ report, generatedAt });
    const buffer = await generateReportPdfHtml(html);

    const fileName = `cgcp-report-${report.id.slice(0, 8)}.pdf`;

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${encodeURIComponent(fileName)}"`,
        "Cache-Control": "no-cache, no-store, must-revalidate",
        Pragma: "no-cache",
        Expires: "0",
      },
    });
  } catch (err) {
    console.error("[GET /report/[id]/pdf]", err);
    if (err instanceof Error) {
      console.error("Error message:", err.message);
      console.error("Error stack:", err.stack);
    }
    return NextResponse.json(
      { error: "পিডিএফ তৈরি করতে ব্যর্থ হয়েছে। আবার চেষ্টা করুন।" },
      { status: 500 },
    );
  }
}

export async function OPTIONS(_request: NextRequest) {
  return new NextResponse(null, {
    status: 200,
    headers: {
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
