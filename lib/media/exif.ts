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

import piexif from "piexifjs";

/**
 * EXIF helpers for citizen photo uploads (browser side, JPEG only).
 *
 * Why this exists:
 *  - The AI verification (verifyReport.ts) reads EXIF (Software, DateTime…)
 *    to spot edited photos. Re-encoding a photo on a <canvas> DROPS all EXIF,
 *    so we copy the useful tags back after compressing.
 *  - Photos go to a PUBLIC bucket, so GPS coordinates must never be kept:
 *    they could expose an anonymous reporter's exact position.
 *
 * Every function takes/returns "data URLs" because that is what piexifjs speaks.
 */

type Ifd = Record<number, unknown>;

// Tags worth keeping for authenticity checks. Deliberately NOT kept:
// GPS, thumbnail, MakerNote, ImageWidth/Length (would be wrong after resize),
// and Orientation (re-written as 1 because the rotation is baked into pixels).
const KEEP_0TH = [
  piexif.ImageIFD.Make,
  piexif.ImageIFD.Model,
  piexif.ImageIFD.Software,
  piexif.ImageIFD.DateTime,
];
const KEEP_EXIF = [
  piexif.ExifIFD.DateTimeOriginal,
  piexif.ExifIFD.DateTimeDigitized,
];

function pickStrings(source: Ifd | undefined, tags: number[]): Ifd {
  const out: Ifd = {};
  for (const tag of tags) {
    const v = source?.[tag];
    if (typeof v === "string" && v.length > 0) out[tag] = v;
  }
  return out;
}

/**
 * Builds a minimal, GPS-free EXIF block from the ORIGINAL photo.
 * Returns null when the original has nothing worth keeping, so we never
 * fabricate EXIF on a photo that did not have any.
 */
export function buildSafeExif(originalDataUrl: string): string | null {
  const src = piexif.load(originalDataUrl);
  const zeroth = pickStrings(src["0th"] as Ifd | undefined, KEEP_0TH);
  const exif = pickStrings(src.Exif as Ifd | undefined, KEEP_EXIF);

  if (Object.keys(zeroth).length === 0 && Object.keys(exif).length === 0) {
    return null;
  }

  zeroth[piexif.ImageIFD.Orientation] = 1;
  return piexif.dump({
    "0th": zeroth,
    Exif: exif,
    GPS: {},
    "1st": {},
  });
}

/** Writes an EXIF block (from buildSafeExif) into a freshly encoded JPEG. */
export function insertExif(exifBytes: string, jpegDataUrl: string): string {
  return piexif.insert(exifBytes, jpegDataUrl);
}

/** True when the JPEG carries any GPS tags. */
export function hasGps(jpegDataUrl: string): boolean {
  const src = piexif.load(jpegDataUrl);
  return Boolean(src.GPS && Object.keys(src.GPS).length > 0);
}

/**
 * Removes ONLY the GPS block (and the embedded thumbnail, which can carry its
 * own GPS-bearing copy). Pixels and every other tag are untouched, so the file
 * is not re-encoded. Returns the input unchanged when there is no GPS.
 */
export function stripGpsKeepRest(jpegDataUrl: string): string {
  if (!hasGps(jpegDataUrl)) return jpegDataUrl;
  const src = piexif.load(jpegDataUrl);
  src.GPS = {};
  src["1st"] = {};
  delete src.thumbnail;
  return piexif.insert(piexif.dump(src), jpegDataUrl);
}

/** Last-resort privacy fallback: drops ALL EXIF from the JPEG. */
export function removeAllExif(jpegDataUrl: string): string {
  return piexif.remove(jpegDataUrl);
}
