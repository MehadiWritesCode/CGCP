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

// components/citizen/report-details/MediaGallery.tsx
import Image from "next/image";
import Link from "next/link";
import { getLocale, getT } from "@/lib/i18n/server";
import { localizeDigits } from "@/lib/i18n/translate";
import type { ReportMedia } from "@/lib/schemas/citizen/report-details";

interface MediaGalleryProps {
  media: ReportMedia[];
}

export async function MediaGallery({ media }: MediaGalleryProps) {
  if (media.length === 0) return null;
  const t = await getT();
  const locale = await getLocale();

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
      <h2 className="font-semibold text-gray-800 text-sm mb-3">
        {t("rd.media")}{" "}
        <span className="font-normal text-gray-400">
          {t("rd.count", { n: localizeDigits(media.length, locale) })}
        </span>
      </h2>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {media.map((item) => (
          <Link
            key={item.id}
            href={item.public_url}
            target="_blank"
            rel="noopener noreferrer"
            className="relative aspect-square rounded-lg overflow-hidden border border-gray-100 block group"
          >
            {item.media_type === "image" ? (
              <>
                <Image
                  src={item.public_url}
                  alt={t("rd.mediaAlt")}
                  fill
                  sizes="(max-width: 640px) 50vw, 33vw"
                  className="object-cover transition-opacity group-hover:opacity-90"
                />
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                  <span className="opacity-0 group-hover:opacity-100 text-white text-xs bg-black/50 px-2 py-1 rounded-full transition-opacity">
                    {t("rd.enlarge")}
                  </span>
                </div>
              </>
            ) : (
              <video
                src={item.public_url}
                className="w-full h-full object-cover"
                controls
                preload="metadata"
              />
            )}
          </Link>
        ))}
      </div>
    </div>
  );
}
