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

import { useMemo, useRef, useState, type ReactNode } from "react";
import { useForm, FormProvider, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  Loader2,
  AlertTriangle,
  EyeOff,
  CheckCircle2,
  Circle,
  RotateCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  createReportSchema,
  type ReportFormData,
} from "@/lib/schemas/citizen/reportSchema";
import { useLocale, useT } from "@/lib/i18n/client";
import { localizeDigits } from "@/lib/i18n/translate";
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
import { useReportDraft } from "./useReportDraft";
import type { MediaFile, UploadState } from "./MediaSection";
import { useRouter } from "next/navigation";

interface NewReportFormProps {
  profileLocation: ProfileLocation | null;
  /** Server-rendered top bar, passed from the page (this file is a client component). */
  topbar: ReactNode;
  /** Used to scope the local draft to this user (shared phones). */
  userId?: string;
}

/**
 * idle            – editing the form
 * creating        – step 1: the report row is being created
 * uploading       – step 2: photos/videos going straight to storage
 * finalizing      – step 3: saving media rows + starting AI verification
 * uploadsFailed   – report exists; some files failed → retry or continue
 */
type Phase = "idle" | "creating" | "uploading" | "finalizing" | "uploadsFailed";

interface UploadSlot {
  index: number;
  path: string;
  token: string;
}
interface UploadedFile {
  path: string;
  type: string;
  size: number;
}

const UPLOAD_ATTEMPTS = 3; // automatic retries per file before showing "failed"
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export function NewReportForm({
  profileLocation,
  topbar,
  userId,
}: NewReportFormProps) {
  const t = useT();
  const locale = useLocale();
  const schema = useMemo(() => createReportSchema(t), [t]);
  const [phase, setPhase] = useState<Phase>("idle");
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [statuses, setStatuses] = useState<UploadState[]>([]);
  const [nonRetryable, setNonRetryable] = useState<number[]>([]);
  const [gpsLocation, setGpsLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  // State that must survive between "submit" and "retry/continue" clicks.
  const pendingRef = useRef<{
    reportId: string;
    slots: UploadSlot[];
    done: Map<number, UploadedFile>;
  } | null>(null);

  const methods = useForm<ReportFormData>({
    resolver: zodResolver(schema),
    defaultValues: { is_anonymous: false, is_emergency: false },
  });

  const { clearDraft } = useReportDraft(methods, userId);

  const router = useRouter();

  const {
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = methods;
  const isAnonymous = watch("is_anonymous");
  const isEmergency = watch("is_emergency");

  const busy =
    phase === "creating" || phase === "uploading" || phase === "finalizing";
  const locked = phase !== "idle";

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
      toast.error(t("rn.fillForm"), {
        description: firstError.message as string,
      });
    }
  };

  function setStatus(index: number, state: UploadState) {
    setStatuses((prev) => {
      const next = [...prev];
      next[index] = state;
      return next;
    });
  }

  /** Uploads one file to its signed URL, retrying automatically on failure. */
  async function uploadOne(slot: UploadSlot): Promise<UploadedFile | null> {
    const file = mediaFiles[slot.index].file;
    const supabase = createClient();
    setStatus(slot.index, "uploading");

    for (let attempt = 1; attempt <= UPLOAD_ATTEMPTS; attempt++) {
      const { error } = await supabase.storage
        .from("report-media")
        .uploadToSignedUrl(slot.path, slot.token, file, {
          contentType: file.type,
        });

      // "already exists" means an earlier attempt actually reached storage.
      if (!error || /already exists|duplicate/i.test(error.message)) {
        setStatus(slot.index, "done");
        const uploaded = { path: slot.path, type: file.type, size: file.size };
        pendingRef.current?.done.set(slot.index, uploaded);
        return uploaded;
      }

      console.error(
        `[NewReportForm] upload failed (try ${attempt}/${UPLOAD_ATTEMPTS}):`,
        error.message,
      );
      if (attempt < UPLOAD_ATTEMPTS) await sleep(800 * attempt);
    }

    setStatus(slot.index, "failed");
    return null;
  }

  /** Step 3: tell the server which files made it, then open the report. */
  async function finalizeAndGo() {
    const pending = pendingRef.current;
    if (!pending) return;
    setPhase("finalizing");
    try {
      await finalizeReportAction({
        reportId: pending.reportId,
        files: [...pending.done.values()],
      });
      router.push(`/report/${pending.reportId}`);
    } catch (err) {
      console.error("[NewReportForm] finalize failed:", err);
      toast.error(t("rn.finalizeFailed"));
      setPhase("uploadsFailed");
    }
  }

  async function retryOne(index: number) {
    const slot = pendingRef.current?.slots.find((s) => s.index === index);
    if (!slot) return;
    await uploadOne(slot);
  }

  async function retryAllFailed() {
    const pending = pendingRef.current;
    if (!pending) return;
    setPhase("uploading");
    const todo = pending.slots.filter((s) => !pending.done.has(s.index));
    await Promise.all(todo.map(uploadOne));
    if (pending.slots.every((s) => pending.done.has(s.index))) {
      await finalizeAndGo();
    } else {
      toast.warning(t("rn.filesPending"));
      setPhase("uploadsFailed");
    }
  }

  const onSubmit: SubmitHandler<ReportFormData> = async (data) => {
    setPhase("creating");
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
      const result = await createReportAction(fd);

      if (result && !result.success) {
        toast.error(result.message);
        if (result.errors) {
          for (const [field, messages] of Object.entries(result.errors)) {
            methods.setError(field as keyof ReportFormData, {
              message: (messages as string[])[0],
            });
          }
        }
        setPhase("idle");
        return;
      }

      if (!result?.success) {
        setPhase("idle");
        return;
      }

      // The report row exists now → the draft is no longer needed.
      clearDraft();

      // No media → nothing to upload, go straight to the report.
      if (result.uploads.length === 0 && mediaFiles.length === 0) {
        router.push(`/report/${result.reportId}`);
        return;
      }

      pendingRef.current = {
        reportId: result.reportId,
        slots: result.uploads,
        done: new Map(),
      };

      // Files for which the server could not issue an upload slot.
      const slotted = new Set(result.uploads.map((u) => u.index));
      const missing = mediaFiles.map((_, i) => i).filter((i) => !slotted.has(i));
      setNonRetryable(missing);
      setStatuses(
        mediaFiles.map((_, i) => (slotted.has(i) ? "idle" : "failed")),
      );

      setPhase("uploading");
      await Promise.all(result.uploads.map(uploadOne));

      const allSlotsDone = result.uploads.every((u) =>
        pendingRef.current?.done.has(u.index),
      );

      if (allSlotsDone && missing.length === 0) {
        await finalizeAndGo();
      } else {
        toast.warning(t("rn.mediaFailed"), {
          description: t("rn.mediaFailedDesc"),
        });
        setPhase("uploadsFailed");
      }
    } catch (err) {
      const digest = (err as { digest?: string })?.digest;

      // Next.js redirect() throws a special error — must be rethrown, not swallowed
      if (typeof digest === "string" && digest.startsWith("NEXT_REDIRECT")) {
        throw err;
      }

      console.error("[NewReportForm] submit failed:", err);
      toast.error(t("rn.submitFailed"));
      // Nothing was created if we are still before the upload step.
      if (!pendingRef.current) setPhase("idle");
      else setPhase("uploadsFailed");
    }
  };

  // ── progress helpers ──
  const hasMedia = mediaFiles.length > 0;
  const doneCount = statuses.filter((s) => s === "done").length;
  const failedCount = statuses.filter((s) => s === "failed").length;

  const buttonLabel =
    phase === "creating"
      ? t("rn.creating")
      : phase === "uploading"
        ? t("rn.uploadingProgress", {
            done: localizeDigits(doneCount, locale),
            total: localizeDigits(mediaFiles.length, locale),
          })
        : phase === "finalizing"
          ? t("rn.finalizing")
          : t("rn.submit");

  const steps = [
    { key: "creating", label: t("rn.stepCreate") },
    ...(hasMedia ? [{ key: "uploading", label: t("rn.stepUpload") }] : []),
    { key: "finalizing", label: t("rn.stepFinalize") },
  ];
  const order = ["creating", "uploading", "finalizing"];
  const currentIdx = order.indexOf(phase === "uploadsFailed" ? "uploading" : phase);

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
            {/* Once the report exists, the fields must not be edited any more.
                MediaSection sits OUTSIDE the fieldsets on purpose: its per-file
                "retry" buttons must stay clickable while everything else is locked
                (it locks add/remove itself via the `locked` prop). */}
            <fieldset
              disabled={locked}
              className="space-y-3 min-w-0 border-0 p-0 m-0"
            >
              <ToggleRow
                icon={
                  <AlertTriangle
                    className={`w-4 h-4 ${isEmergency ? "text-white" : "text-orange-400"}`}
                  />
                }
                title={t("rn.emergency")}
                subtitle={t("rn.emergencySub")}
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
            </fieldset>

            <MediaSection
              files={mediaFiles}
              onChange={setMediaFiles}
              statuses={phase === "idle" ? undefined : statuses}
              locked={locked}
              onRetry={retryOne}
              nonRetryable={nonRetryable}
            />

            <fieldset
              disabled={locked}
              className="min-w-0 border-0 p-0 m-0"
            >
              <ToggleRow
                icon={
                  <EyeOff
                    className={`w-4 h-4 ${isAnonymous ? "text-white" : "text-purple-400"}`}
                  />
                }
                title={t("rn.anonymous")}
                subtitle={t("rn.anonymousSub")}
                active={isAnonymous}
                activeColor="border-purple-400 bg-gradient-to-r from-purple-500 to-indigo-500"
                onClick={() => setValue("is_anonymous", !isAnonymous)}
              />
            </fieldset>

            {/* Step-by-step status while submitting */}
            {locked && (
              <div
                className="bg-white border border-gray-200 rounded-xl p-4 space-y-3"
                role="status"
                aria-live="polite"
              >
                <ol className="space-y-2">
                  {steps.map((step) => {
                    const idx = order.indexOf(step.key);
                    const isDone = idx < currentIdx;
                    const isCurrent = idx === currentIdx;
                    return (
                      <li
                        key={step.key}
                        className="flex items-center gap-2 text-[13px]"
                      >
                        {isDone ? (
                          <CheckCircle2 className="w-4 h-4 text-green-600" />
                        ) : isCurrent && busy ? (
                          <Loader2 className="w-4 h-4 text-green-600 animate-spin" />
                        ) : isCurrent ? (
                          <AlertTriangle className="w-4 h-4 text-orange-500" />
                        ) : (
                          <Circle className="w-4 h-4 text-gray-300" />
                        )}
                        <span
                          className={
                            isDone || isCurrent
                              ? "text-gray-800 font-medium"
                              : "text-gray-400"
                          }
                        >
                          {step.label}
                        </span>
                      </li>
                    );
                  })}
                </ol>

                {hasMedia && statuses.length > 0 && (
                  <div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-green-500 transition-all duration-300"
                        style={{
                          width: `${(doneCount / mediaFiles.length) * 100}%`,
                        }}
                      />
                    </div>
                    <p className="text-[12px] text-gray-500 mt-1">
                      {t("rn.filesUploaded", {
                        done: localizeDigits(doneCount, locale),
                        total: localizeDigits(mediaFiles.length, locale),
                      })}
                    </p>
                  </div>
                )}
              </div>
            )}

            {phase === "uploadsFailed" ? (
              <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 space-y-3">
                <p className="text-[13px] text-orange-800">
                  {t("rn.partialFail", {
                    n: localizeDigits(failedCount, locale),
                  })}
                </p>
                <div className="flex flex-col sm:flex-row gap-2">
                  <Button
                    type="button"
                    onClick={retryAllFailed}
                    className="flex-1 h-11 bg-green-600 hover:bg-green-700 text-white gap-2"
                  >
                    <RotateCw className="w-4 h-4" />
                    {t("rn.retryAll")}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={finalizeAndGo}
                    className="flex-1 h-11"
                  >
                    {t("rn.continueWithRest")}
                  </Button>
                </div>
              </div>
            ) : (
              <Button
                type="submit"
                className="w-full h-12 bg-green-600 hover:bg-green-700 active:bg-green-800 text-white font-semibold text-[15px] rounded-xl shadow-sm transition-all"
                disabled={locked}
              >
                {busy ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    {buttonLabel}
                  </span>
                ) : (
                  t("rn.submit")
                )}
              </Button>
            )}
          </form>
        </FormProvider>
      </main>
    </div>
  );
}
