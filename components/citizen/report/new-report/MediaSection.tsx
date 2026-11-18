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

import { useRef } from "react";
import Image from "next/image";
import { toast } from "sonner";
import { Upload, X, ImageIcon, Video } from "lucide-react";
import { Section } from "./ui/Section";

export interface MediaFile {
  file: File;
  preview: string;
  type: "image" | "video";
}

interface MediaSectionProps {
  files: MediaFile[];
  onChange: (files: MediaFile[]) => void;
}

export function MediaSection({ files, onChange }: MediaSectionProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(e.target.files || []);
    if (!selected.length) return;
    if (files.length + selected.length > 5) {
      toast.error("সর্বোচ্চ ৫টি ফাইল আপলোড করা যাবে");
      return;
    }
    const tooBig = selected.find((f) => f.size > 20 * 1024 * 1024);
    if (tooBig) {
      toast.error("প্রতিটি ফাইল সর্বোচ্চ ২০ MB হতে হবে");
      return;
    }
    const newFiles: MediaFile[] = selected.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      type: file.type.startsWith("video/") ? "video" : "image",
    }));
    onChange([...files, ...newFiles]);
    e.target.value = "";
  }

  function removeFile(index: number) {
    const updated = [...files];
    URL.revokeObjectURL(updated[index].preview);
    updated.splice(index, 1);
    onChange(updated);
  }

  return (
    <Section
      title="ছবি / ভিডিও"
      badge="(ঐচ্ছিক)"
      action={
        <span className="text-[12px] text-gray-400">{files.length}/৫</span>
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
              <button
                type="button"
                onClick={() => removeFile(i)}
                className="absolute top-1 right-1 w-5 h-5 bg-gray-900/70 rounded-full flex items-center justify-center hover:bg-red-500 transition-colors"
              >
                <X className="w-3 h-3 text-white" />
              </button>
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

      {files.length < 5 && (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="w-full border-2 border-dashed border-gray-200 rounded-xl p-5 flex flex-col items-center gap-2 hover:border-green-300 hover:bg-green-50/50 transition-all group"
        >
          <div className="w-10 h-10 rounded-xl bg-gray-100 group-hover:bg-green-100 flex items-center justify-center transition-colors">
            <Upload className="w-5 h-5 text-gray-400 group-hover:text-green-500 transition-colors" />
          </div>
          <p className="text-[13px] font-medium text-gray-600">
            ছবি বা ভিডিও যোগ করুন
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
