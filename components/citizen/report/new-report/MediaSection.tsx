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

import { useRef, useState } from "react";
import Image from "next/image";
import { toast } from "sonner";
import {
  Upload,
  X,
  ImageIcon,
  Video,
  Loader2,
  CheckCircle2,
  RotateCw,
} from "lucide-react";
import { useLocale, useT } from "@/lib/i18n/client";
import { localizeDigits } from "@/lib/i18n/translate";
import { Section } from "./ui/Section";
import { prepareImageForUpload } from "@/lib/media/compressImage";

export interface MediaFile {
  file: File;
  preview: string;
  type: "image" | "video";
}

const MAX_BYTES = 20 * 1024 * 1024;

/** Per-file state shown while the report is being submitted. */
export type UploadState = "idle" | "uploading" | "done" | "failed";

interface MediaSectionProps {
  files: MediaFile[];
  onChange: (files: MediaFile[]) => void;
  /** One entry per file (same order). Omit/empty = normal editing mode. */
  statuses?: UploadState[];
  /** Locks add/remove while submitting. */
  locked?: boolean;
  /** Called for a failed file that can still be retried. */
  onRetry?: (index: number) => void;
  /** Indexes that cannot be retried (e.g. no upload slot was issued). */
  nonRetryable?: number[];
}

export function MediaSection({
  files,
  onChange,
  statuses,
  locked = false,
  onRetry,
  nonRetryable = [],
}: MediaSectionProps) {
  const t = useT();
  const locale = useLocale();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [processing, setProcessing] = useState(false);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (locked || processing) return;
    const input = e.target;
    const selected = Array.from(input.files || []);
    input.value = "";
    if (!selected.length) return;
    if (files.length + selected.length > 5) {
      toast.error(t("rn.maxFiles", { n: localizeDigits(5, locale) }));
      return;
    }

    // Videos can't be shrunk here, so they keep the 20 MB cap up front.
    const bigVideo = selected.find(
      (f) => f.type.startsWith("video/") && f.size > MAX_BYTES,
    );
    if (bigVideo) {
      toast.error(t("rn.fileTooBig", { size: localizeDigits(20, locale) }));
      return;
    }

    setProcessing(true);
    try {
      // Photos are resized in the browser (EXIF kept, GPS removed) → far less
      // data to upload on mobile networks and faster AI verification.
      const prepared = await Promise.all(
        selected.map((f) =>
          f.type.startsWith("image/")
            ? prepareImageForUpload(f).catch(() => f)
            : f,
        ),
      );

      // The cap still applies to what will actually be uploaded.
      if (prepared.some((f) => f.size > MAX_BYTES)) {
        toast.error(t("rn.fileTooBig", { size: localizeDigits(20, locale) }));
        return;
      }

      const newFiles: MediaFile[] = prepared.map((file) => ({
        file,
        preview: URL.createObjectURL(file),
        type: file.type.startsWith("video/") ? "video" : "image",
      }));
      onChange([...files, ...newFiles]);
    } finally {
      setProcessing(false);
    }
  }

  function removeFile(index: number) {
    if (locked) return;
    const updated = [...files];
    URL.revokeObjectURL(updated[index].preview);
    updated.splice(index, 1);
    onChange(updated);
  }

  return (
    <Section
      title={t("rn.media")}
      badge={t("common.optional")}
      action={
        <span className="text-[12px] text-gray-400">{localizeDigits(files.length, locale)}/{localizeDigits(5, locale)}
        </span>
      }
    >
      {files.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
          {files.map((media, i) => (
            <div
              key={i}
              className="relative aspect-square rounded-xl overflow-hidden border border-gray-100 bg-gray-50"
            >
              {media.type === "image" ? (
                <Image
                  src={media.preview}
                  alt="preview"
                  fill
                  className="object-cover"
                  unoptimized
                />
              ) : (
                <div className="relative w-full h-full">
                  <video
                    src={media.preview}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                    <Video className="w-5 h-5 text-white" />
                  </div>
                </div>
              )}
              {statuses?.[i] === "uploading" && (
                <div
                  className="absolute inset-0 bg-black/45 flex items-center justify-center"
                  role="status"
                  aria-label={t("rn.uploadingAria")}
                >
                  <Loader2 className="w-6 h-6 text-white animate-spin" />
                </div>
              )}
              {statuses?.[i] === "done" && (
                <div className="absolute inset-0 bg-green-600/35 flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-white drop-shadow" />
                </div>
              )}
              {statuses?.[i] === "failed" && (
                <div className="absolute inset-0 bg-red-600/70 flex flex-col items-center justify-center gap-1 px-1">
                  <span className="text-[11px] font-medium text-white text-center leading-tight">
                    {t("rn.uploadFailed")}
                  </span>
                  {onRetry && !nonRetryable.includes(i) && (
                    <button
                      type="button"
                      onClick={() => onRetry(i)}
                      className="flex items-center gap-1 bg-white text-red-600 text-[11px] font-semibold rounded-md px-2 py-1"
                    >
                      <RotateCw className="w-3 h-3" />
                      {t("rn.retryShort")}
                    </button>
                  )}
                </div>
              )}
              {!locked && (
                <button
                  type="button"
                  onClick={() => removeFile(i)}
                  className="absolute top-1 right-1 w-5 h-5 bg-gray-900/70 rounded-full flex items-center justify-center hover:bg-red-500 transition-colors"
                >
                  <X className="w-3 h-3 text-white" />
                </button>
              )}
              <div className="absolute bottom-1 left-1">
                {media.type === "image" ? (
                  <ImageIcon className="w-3 h-3 text-white/80" />
                ) : (
                  <Video className="w-3 h-3 text-white/80" />
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {files.length < 5 && !locked && (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={processing}
          className="w-full border-2 border-dashed border-gray-200 rounded-xl p-5 flex flex-col items-center gap-2 hover:border-green-300 hover:bg-green-50/50 transition-all group disabled:opacity-70 disabled:cursor-wait"
        >
          <div className="w-10 h-10 rounded-xl bg-gray-100 group-hover:bg-green-100 flex items-center justify-center transition-colors">
            {processing ? (
              <Loader2 className="w-5 h-5 text-green-600 animate-spin" />
            ) : (
              <Upload className="w-5 h-5 text-gray-400 group-hover:text-green-500 transition-colors" />
            )}
          </div>
          <p className="text-[13px] font-medium text-gray-600">
            {processing ? t("rn.preparing") : t("rn.addMedia")}
          </p>
        </button>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*,video/*"
        multiple
        className="hidden"
        onChange={handleFileChange}
      />
    </Section>
  );
}
