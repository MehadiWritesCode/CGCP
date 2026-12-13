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

/**
 * Shrinks a citizen's photo in the browser BEFORE it is uploaded.
 *
 * Order of attempts (each step only runs if the previous one did not return):
 *  1. Resize + re-encode as JPEG, then copy back a minimal EXIF block
 *     (Make/Model/Software/DateTime*) so the AI authenticity check still works.
 *     GPS is never copied.
 *  2. (JPEG only) Keep the original pixels but strip the GPS block.
 *  3. (JPEG only) Strip ALL EXIF (privacy-safe; the server treats "no EXIF"
 *     as a soft signal, not a rejection).
 *  4. Give up and return the original file (never blocks the citizen).
 *
 * Videos, GIF, SVG and HEIC are returned untouched.
 */

const MAX_DIMENSION = 1600; // longest side, px
const JPEG_QUALITY = 0.8;
const SKIP_BELOW_BYTES = 350 * 1024; // already small + small enough → leave alone
const COMPRESSIBLE = ["image/jpeg", "image/png", "image/webp"];

function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [meta, b64] = dataUrl.split(",");
  const mime = /data:([^;]+);/.exec(meta)?.[1] ?? "image/jpeg";
  const bin = atob(b64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

/**
 * Decodes through an <img>: every current browser applies the EXIF
 * orientation there, so the pixels we draw are already upright.
 */
function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image decode failed"));
    };
    img.src = url;
  });
}

/** Returns a resized JPEG blob, or null when no resizing is worthwhile. */
async function resizeToJpeg(file: File): Promise<Blob | null> {
  const img = await loadImage(file);
  const { naturalWidth: w, naturalHeight: h } = img;
  const scale = Math.min(1, MAX_DIMENSION / Math.max(w, h));

  if (scale === 1 && file.size <= SKIP_BELOW_BYTES) return null;

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(w * scale));
  canvas.height = Math.max(1, Math.round(h * scale));
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("no 2d context");

  // JPEG has no transparency: paint white so PNGs don't turn black.
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/jpeg", JPEG_QUALITY),
  );
  if (!blob) throw new Error("toBlob returned null");
  return blob;
}

function toFile(blob: Blob, original: File, forceJpegName: boolean): File {
  const name = forceJpegName
    ? original.name.replace(/\.[^./\\]+$/, "") + ".jpg"
    : original.name;
  return new File([blob], name, {
    type: blob.type || original.type,
    lastModified: original.lastModified,
  });
}

export async function prepareImageForUpload(file: File): Promise<File> {
  if (!COMPRESSIBLE.includes(file.type)) return file;
  const isJpeg = file.type === "image/jpeg";

  // EXIF helpers (and piexifjs) are only needed for JPEGs → load on demand.
  let exif: typeof import("./exif") | null = null;
  let originalUrl: string | null = null;
  if (isJpeg) {
    try {
      exif = await import("./exif");
      originalUrl = await readAsDataUrl(file);
    } catch (err) {
      // e.g. the lazy chunk could not be fetched on a bad connection
      console.warn("[prepareImageForUpload] EXIF module unavailable:", err);
    }
  }

  // 1) resize + keep a GPS-free EXIF subset
  try {
    const resized = await resizeToJpeg(file);
    if (resized) {
      let out: Blob = resized;
      if (exif && originalUrl) {
        const safeExif = exif.buildSafeExif(originalUrl);
        if (safeExif) {
          const withExif = exif.insertExif(safeExif, await readAsDataUrl(resized));
          out = dataUrlToBlob(withExif);
        }
      }
      if (out.size < file.size) return toFile(out, file, !isJpeg);
    }
  } catch (err) {
    console.warn("[prepareImageForUpload] resize failed:", err);
  }

  // 2) / 3) privacy fallbacks for JPEG originals we could not shrink
  if (exif && originalUrl) {
    try {
      const stripped = exif.stripGpsKeepRest(originalUrl);
      return stripped === originalUrl
        ? file // no GPS present → untouched
        : toFile(dataUrlToBlob(stripped), file, false);
    } catch (err) {
      console.warn("[prepareImageForUpload] GPS strip failed:", err);
    }
    try {
      return toFile(dataUrlToBlob(exif.removeAllExif(originalUrl)), file, false);
    } catch (err) {
      console.warn("[prepareImageForUpload] EXIF removal failed:", err);
    }
  }

  // 4) nothing worked → upload as is
  return file;
}
