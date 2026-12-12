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
import { reportSchema } from "@/lib/schemas/citizen/reportSchema";
import type { TablesInsert } from "@/types/database.types";
import { v4 as uuidv4 } from "uuid";
import { verifyReportAction } from "./verifyReport";
import { getCurrentUser } from "@/lib/auth/getCurrentUser";

const TAG = "[createReport]";

export async function createReportAction(formData: FormData) {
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

  const parsed = reportSchema.safeParse(raw);
  if (!parsed.success) {
    console.warn(
      `${TAG} validation failed:`,
      JSON.stringify(parsed.error.flatten().fieldErrors),
    );
    return {
      success: false,
      message: "ফর্ম পূরণ সম্পন্ন করুন",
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
      success: false,
      message: error?.message ?? "রিপোর্ট জমা দিতে ব্যর্থ হয়েছে",
    };
  }
  console.log(`${TAG} report inserted: ${report.id} (${lap()})`);

  // Upload media BEFORE AI verification so Gemini can analyse the images.
  const mediaFiles = (formData.getAll("media") as File[]).filter(
    (f) => f.size > 0,
  );
  console.log(`${TAG} media files received: ${mediaFiles.length}`);

  const uploaded = await Promise.all(
    mediaFiles.map(async (file) => {
      const ext = file.name.split(".").pop();
      const path = `${user.id}/${report.id}/${uuidv4()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("report-media")
        .upload(path, file, { contentType: file.type });

      if (uploadError) {
        console.error(
          `${TAG} upload FAILED for ${file.name}:`,
          uploadError.message,
        );
        return null;
      }

      const { data: urlData } = supabase.storage
        .from("report-media")
        .getPublicUrl(path);

      return {
        report_id: report.id,
        uploaded_by: user.id,
        media_type: file.type.startsWith("video/")
          ? ("video" as const)
          : ("image" as const),
        storage_path: path,
        public_url: urlData.publicUrl,
        file_size_kb: Math.round(file.size / 1024),
        mime_type: file.type,
      };
    }),
  );

  const mediaRows = uploaded.filter(
    (row): row is NonNullable<typeof row> => row !== null,
  );
  console.log(
    `${TAG} uploaded ${mediaRows.length}/${mediaFiles.length} files (${lap()})`,
  );

  if (mediaRows.length > 0) {
    const { error: mediaInsertError } = await supabase
      .from("report_media")
      .insert(mediaRows);

    if (mediaInsertError) {
      console.error(
        `${TAG} report_media insert FAILED:`,
        mediaInsertError.message,
      );
    } else {
      console.log(`${TAG} report_media saved (${lap()})`);
    }
  }

  // AI verification runs in the BACKGROUND (after the response is sent).
  const verifyParams = {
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

  console.log(`${TAG} scheduling background verification (${lap()})`);

  after(async () => {
    const t1 = Date.now();
    console.log(
      `${TAG} [after] ▶ background verification started: ${report.id}`,
    );
    try {
      const res = await verifyReportAction(verifyParams);
      console.log(
        `${TAG} [after] ✔ finished in ${Date.now() - t1}ms, success=${res.success}`,
      );
    } catch (err) {
      console.error(`${TAG} [after] ✖ CRASHED:`, err);
    }
  });

  // Drop cached (client Router Cache + server) copies of pages that list reports,
  // so history/dashboard show the new report when the user navigates back.
  revalidatePath("/report/history");
  revalidatePath("/dashboard");

  console.log(`${TAG} done, returning reportId (${lap()})`);
  return {
    success: true as const,
    message: "রিপোর্ট জমা হয়েছে",
    reportId: report.id,
  };
}

export type CreateReportState = {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
};
