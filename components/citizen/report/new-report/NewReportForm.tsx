"use client";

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

import { useState, type ReactNode } from "react";
import { useForm, FormProvider, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, AlertTriangle, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  reportSchema,
  type ReportFormData,
} from "@/lib/schemas/citizen/reportSchema";
import {
  createReportAction,
  finalizeReportAction,
} from "@/app/(citizen)/report/new/actions/createReport";
import { createClient } from "@/lib/supabase/client";
import type { ProfileLocation } from "@/lib/queries/citizen/profile";
import { DescriptionSection } from "./DescriptionSection";
import { LocationSection } from "./LocationSection";
import { MediaSection } from "./MediaSection";
import { ToggleRow } from "./ToggleRow";
import type { MediaFile } from "./MediaSection";
import { useRouter } from "next/navigation";

interface NewReportFormProps {
  profileLocation: ProfileLocation | null;
  /** Server-rendered top bar, passed from the page (this file is a client component). */
  topbar: ReactNode;
}

export function NewReportForm({ profileLocation, topbar }: NewReportFormProps) {
  const [loading, setLoading] = useState(false);
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [gpsLocation, setGpsLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const methods = useForm<ReportFormData>({
    resolver: zodResolver(reportSchema),
    defaultValues: { is_anonymous: false, is_emergency: false },
  });

  const router = useRouter();

  const {
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = methods;
  const isAnonymous = watch("is_anonymous");
  const isEmergency = watch("is_emergency");

  // Count filled sections for progress bar
  const filledSections = [
    !!watch("title") && !!watch("description"),
    !!watch("division") &&
      !!watch("district") &&
      !!watch("upazila") &&
      !!watch("union_or_ward") &&
      !!watch("address"),
    mediaFiles.length > 0,
  ].filter(Boolean).length;

  const onInvalid = () => {
    const firstError = Object.values(errors)[0];
    if (firstError?.message) {
      toast.error("ফর্ম পূরণ সম্পন্ন করুন", {
        description: firstError.message as string,
      });
    }
  };

  const onSubmit: SubmitHandler<ReportFormData> = async (data) => {
    const t0 = Date.now();
    console.log("[NewReportForm] ▶ submit started", {
      mediaCount: mediaFiles.length,
      mediaSizesKB: mediaFiles.map((m) => Math.round(m.file.size / 1024)),
      hasGps: !!gpsLocation,
    });

    setLoading(true);
    let navigating = false;
    const fd = new FormData();

    (Object.keys(data) as (keyof ReportFormData)[]).forEach((key) => {
      fd.append(key, String(data[key]));
    });

    if (gpsLocation) {
      fd.append("latitude", String(gpsLocation.lat));
      fd.append("longitude", String(gpsLocation.lng));
    }

    // Files are NOT sent through the server action. Only their metadata is;
    // the browser uploads the bytes straight to Supabase Storage afterwards.
    fd.append(
      "files",
      JSON.stringify(
        mediaFiles.map((m) => ({
          name: m.file.name,
          type: m.file.type,
          size: m.file.size,
        })),
      ),
    );

    try {
      console.log("[NewReportForm] calling createReportAction...");
      const result = await createReportAction(fd);
      console.log(
        `[NewReportForm] action returned after ${Date.now() - t0}ms`,
        result,
      );

      // redirect happens inside action on success, so result only arrives on error
      if (result && !result.success) {
        toast.error(result.message);
        if (result.errors) {
          for (const [field, messages] of Object.entries(result.errors)) {
            methods.setError(field as keyof ReportFormData, {
              message: (messages as string[])[0],
            });
          }
        }
      }

      if (result?.success) {
        if (result.uploads.length > 0) {
          const supabase = createClient();
          const settled = await Promise.all(
            result.uploads.map(async (u) => {
              const file = mediaFiles[u.index].file;
              const { error } = await supabase.storage
                .from("report-media")
                .uploadToSignedUrl(u.path, u.token, file, {
                  contentType: file.type,
                });
              if (error) {
                console.error("[NewReportForm] upload failed:", error.message);
                return null;
              }
              return { path: u.path, type: file.type, size: file.size };
            }),
          );
          const done = settled.filter(
            (f): f is NonNullable<typeof f> => f !== null,
          );
          if (done.length < mediaFiles.length) {
            toast.warning("কিছু ছবি/ভিডিও আপলোড হয়নি");
          }
          await finalizeReportAction({
            reportId: result.reportId,
            files: done,
          });
        }
        navigating = true;
        router.push(`/report/${result.reportId}`);
      }
    } catch (err) {
      const digest = (err as { digest?: string })?.digest;

      // Next.js redirect() throws a special error — must be rethrown, not swallowed
      if (typeof digest === "string" && digest.startsWith("NEXT_REDIRECT")) {
        console.log(
          `[NewReportForm] redirect OK after ${Date.now() - t0}ms →`,
          digest,
        );
        throw err;
      }

      console.error(
        `[NewReportForm] ✖ action FAILED after ${Date.now() - t0}ms:`,
        err,
      );
      console.error("[NewReportForm] error name/message:", {
        name: err instanceof Error ? err.name : typeof err,
        message: err instanceof Error ? err.message : String(err),
        digest,
      });
      toast.error("রিপোর্ট জমা দিতে সমস্যা হয়েছে, আবার চেষ্টা করুন");
    } finally {
      if (!navigating) setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {topbar}

      {/* Progress bar */}
      <div className="h-1 bg-gray-100">
        <div
          className="h-full bg-green-500 transition-all duration-500"
          style={{ width: `${(filledSections / 3) * 100}%` }}
        />
      </div>

      <main
        className="flex-1 px-4 md:px-6 py-5 max-w-4xl w-full mx-auto space-y-3"
        style={{ paddingBottom: "calc(56px + 1.25rem)" }}
      >
        <FormProvider {...methods}>
          <form
            onSubmit={handleSubmit(onSubmit, onInvalid)}
            noValidate
            className="space-y-3"
          >
            <ToggleRow
              icon={
                <AlertTriangle
                  className={`w-4 h-4 ${isEmergency ? "text-white" : "text-orange-400"}`}
                />
              }
              title="জরুরি রিপোর্ট"
              subtitle="জীবন বা সম্পদের তাৎক্ষণিক ঝুঁকি থাকলে চালু করুন"
              active={isEmergency}
              activeColor="border-red-400 bg-gradient-to-r from-red-500 to-orange-500"
              onClick={() => setValue("is_emergency", !isEmergency)}
            />

            <DescriptionSection />

            <LocationSection
              profileLocation={profileLocation}
              gpsLocation={gpsLocation}
              onGpsLocation={(loc) => setGpsLocation(loc)}
            />

            <MediaSection files={mediaFiles} onChange={setMediaFiles} />

            <ToggleRow
              icon={
                <EyeOff
                  className={`w-4 h-4 ${isAnonymous ? "text-white" : "text-purple-400"}`}
                />
              }
              title="পরিচয় গোপন রাখুন"
              subtitle="আপনার নাম ও তথ্য প্রকাশ করা হবে না"
              active={isAnonymous}
              activeColor="border-purple-400 bg-gradient-to-r from-purple-500 to-indigo-500"
              onClick={() => setValue("is_anonymous", !isAnonymous)}
            />

            <Button
              type="submit"
              className="w-full h-12 bg-green-600 hover:bg-green-700 active:bg-green-800 text-white font-semibold text-[15px] rounded-xl shadow-sm transition-all"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  জমা দেওয়া হচ্ছে...
                </span>
              ) : (
                "রিপোর্ট জমা দিন"
              )}
            </Button>
          </form>
        </FormProvider>
      </main>
    </div>
  );
}
