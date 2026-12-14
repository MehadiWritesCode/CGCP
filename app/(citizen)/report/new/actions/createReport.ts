"use server";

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

import { redirect } from "next/navigation";
import { after } from "next/server";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createReportSchema } from "@/lib/schemas/citizen/reportSchema";
import { getT } from "@/lib/i18n/server";
import type { TablesInsert } from "@/types/database.types";
import { v4 as uuidv4 } from "uuid";
import { z } from "zod";
import { verifyReportAction } from "./verifyReport";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";

const TAG = "[createReport]";

export async function createReportAction(formData: FormData) {
  const t = await getT();
  const t0 = Date.now();
  const lap = () => `+${Date.now() - t0}ms`;
  console.log(`${TAG} ▶ started`);

  const supabase = await createClient();
  const user = await getCurrentUser();

  if (!user) {
    console.warn(`${TAG} no user, redirecting to /login`);
    redirect("/login");
  }

  console.log(`${TAG} user ok: ${user.id} (${lap()})`);

  const raw = {
    title: formData.get("title"),
    description: formData.get("description"),
    division: formData.get("division"),
    district: formData.get("district"),
    upazila: formData.get("upazila"),
    union_or_ward: formData.get("union_or_ward"),
    address: formData.get("address"),
    is_anonymous: formData.get("is_anonymous") === "true",
    is_emergency: formData.get("is_emergency") === "true",
  };

  const parsed = createReportSchema(t).safeParse(raw);
  if (!parsed.success) {
    console.warn(
      `${TAG} validation failed:`,
      JSON.stringify(parsed.error.flatten().fieldErrors),
    );
    return {
      success: false as const,
      message: t("rn.fillForm"),
      errors: parsed.error.flatten().fieldErrors,
    };
  }
  console.log(`${TAG} validation ok (${lap()})`);

  const data = parsed.data;
  const lat = formData.get("latitude");
  const lng = formData.get("longitude");

  // sub_category is a placeholder — AI will overwrite it inside verifyReportAction
  const insertData: TablesInsert<"reports"> = {
    citizen_id: user.id,
    title: data.title,
    description: data.description,
    sub_category: "other",
    address: data.address,
    latitude: lat ? parseFloat(lat as string) : null,
    longitude: lng ? parseFloat(lng as string) : null,
    division: data.division,
    district: data.district,
    upazila: data.upazila,
    union_or_ward: data.union_or_ward,
    is_anonymous: data.is_anonymous,
    is_emergency: data.is_emergency,
  };

  const { data: report, error } = await supabase
    .from("reports")
    .insert(insertData)
    .select()
    .single();

  if (error || !report) {
    console.error(`${TAG} report insert FAILED:`, error?.message, error);
    return {
      success: false as const,
      message: error?.message ?? t("server.reportFailed"),
    };
  }
  console.log(`${TAG} report inserted: ${report.id} (${lap()})`);

  // Media goes browser -> Supabase Storage directly (signed upload URLs), so the
  // photo bytes never pass through this server (no Vercel body-size limit, faster).
  const verifyParams: VerifyParams = {
    reportId: report.id,
    title: data.title,
    description: data.description,
    district: data.district,
    upazila: data.upazila,
    division: data.division,
    latitude: lat ? parseFloat(lat as string) : 0,
    longitude: lng ? parseFloat(lng as string) : 0,
    address: data.address,
    citizenId: user.id,
  };

  let fileMetas: MediaMeta[] = [];
  try {
    fileMetas = z
      .array(mediaMetaSchema)
      .max(MAX_FILES)
      .parse(JSON.parse(String(formData.get("files") ?? "[]")));
  } catch {
    fileMetas = [];
  }

  if (fileMetas.length === 0) {
    scheduleVerification(verifyParams);
    revalidatePath("/report/history");
    revalidatePath("/dashboard");
    console.log(`${TAG} done, no media (${lap()})`);
    return {
      success: true as const,
      message: t("server.reportSubmitted"),
      reportId: report.id,
      uploads: [] as { index: number; path: string; token: string }[],
    };
  }

  const uploads: { index: number; path: string; token: string }[] = [];
  for (const [index, meta] of fileMetas.entries()) {
    const ext = (meta.name.split(".").pop() ?? "bin")
      .replace(/[^a-zA-Z0-9]/g, "")
      .slice(0, 8);
    const path = `${user.id}/${report.id}/${uuidv4()}.${ext || "bin"}`;
    const { data: signed, error: signError } = await supabase.storage
      .from("report-media")
      .createSignedUploadUrl(path);
    if (signError || !signed) {
      console.error(`${TAG} signed url FAILED:`, signError?.message);
      continue;
    }
    uploads.push({ index, path, token: signed.token });
  }

  console.log(`${TAG} signed ${uploads.length}/${fileMetas.length} (${lap()})`);
  return {
    success: true as const,
    message: t("server.reportSubmitted"),
    reportId: report.id,
    uploads,
  };
}

/**
 * Step 2 (only when media exists): called after the browser finished uploading.
 * Saves report_media rows, then starts AI verification in the background.
 */
export async function finalizeReportAction(input: {
  reportId: string;
  files: { path: string; type: string; size: number }[];
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const supabase = await createClient();

  const { data: report } = await supabase
    .from("reports")
    .select(
      "id, title, description, district, upazila, division, latitude, longitude, address",
    )
    .eq("id", input.reportId)
    .eq("citizen_id", user.id)
    .single();

  if (!report) {
    return {
      success: false as const,
      message: (await getT())("server.reportNotFound"),
    };
  }

  const prefix = `${user.id}/${report.id}/`;
  const rows = input.files
    .filter((f) => f.path.startsWith(prefix) && !f.path.includes(".."))
    .slice(0, MAX_FILES)
    .map((f) => ({
      report_id: report.id,
      uploaded_by: user.id,
      media_type: f.type.startsWith("video/")
        ? ("video" as const)
        : ("image" as const),
      storage_path: f.path,
      public_url: supabase.storage.from("report-media").getPublicUrl(f.path)
        .data.publicUrl,
      file_size_kb: Math.round(f.size / 1024),
      mime_type: f.type,
    }));

  if (rows.length > 0) {
    const { error } = await supabase.from("report_media").insert(rows);
    if (error) console.error(`${TAG} report_media insert FAILED:`, error.message);
  }

  scheduleVerification({
    reportId: report.id,
    title: report.title,
    description: report.description,
    district: report.district,
    upazila: report.upazila,
    division: report.division,
    latitude: report.latitude ?? 0,
    longitude: report.longitude ?? 0,
    address: report.address,
    citizenId: user.id,
  });

  revalidatePath("/report/history");
  revalidatePath("/dashboard");
  return { success: true as const, reportId: report.id };
}

type VerifyParams = Parameters<typeof verifyReportAction>[0];

function scheduleVerification(params: VerifyParams) {
  after(async () => {
    const t1 = Date.now();
    try {
      const res = await verifyReportAction(params);
      console.log(
        `${TAG} [after] ✔ ${Date.now() - t1}ms, success=${res.success}`,
      );
    } catch (err) {
      console.error(`${TAG} [after] ✖ CRASHED:`, err);
    }
  });
}

const MAX_FILES = 5;
const mediaMetaSchema = z.object({
  name: z.string().max(255),
  type: z.string().max(100),
  size: z.number().max(20 * 1024 * 1024),
});
type MediaMeta = z.infer<typeof mediaMetaSchema>;

export type CreateReportState = {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
};
