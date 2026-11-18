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
import { createClient } from "@/lib/supabase/server";
import { reportSchema } from "@/lib/schemas/citizen/reportSchema";
import type { TablesInsert } from "@/types/database.types";
import { v4 as uuidv4 } from "uuid";
import { verifyReportAction } from "./verifyReport";

export async function createReportAction(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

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
    return {
      success: false,
      message: "ফর্ম পূরণ সম্পন্ন করুন",
      errors: parsed.error.flatten().fieldErrors,
    };
  }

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
    return {
      success: false,
      message: error?.message ?? "রিপোর্ট জমা দিতে ব্যর্থ হয়েছে",
    };
  }

  // Upload media BEFORE AI verification so Gemini can analyse the images
  const mediaFiles = formData.getAll("media") as File[];
  for (const file of mediaFiles) {
    if (!file.size) continue;
    const ext = file.name.split(".").pop();
    const path = `${user.id}/${report.id}/${uuidv4()}.${ext}`;
    const { error: uploadError } = await supabase.storage
      .from("report-media")
      .upload(path, file);
    if (uploadError) continue;

    const { data: urlData } = supabase.storage
      .from("report-media")
      .getPublicUrl(path);

    await supabase.from("report_media").insert({
      report_id: report.id,
      uploaded_by: user.id,
      media_type: file.type.startsWith("video/") ? "video" : "image",
      storage_path: path,
      public_url: urlData.publicUrl,
      file_size_kb: Math.round(file.size / 1024),
      mime_type: file.type,
    });
  }

  // AI verification — also detects & saves category automatically
  await verifyReportAction({
    reportId: report.id,
    title: data.title,
    description: data.description,
    district: data.district,
    division: data.division,
    latitude: lat ? parseFloat(lat as string) : 0,
    longitude: lng ? parseFloat(lng as string) : 0,
    address: data.address,
  });

  redirect(`/report/${report.id}`);
}

export type CreateReportState = {
  success: boolean;
  message: string;
  errors?: Record<string, string[]>;
};
