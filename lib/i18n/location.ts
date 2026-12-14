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

import type { Locale } from "./config";
import { divisions, districts, upazilas } from "@/data/location";

/*
 * Reports and hospitals store division / district / upazila as plain text
 * (Bangla names, but older rows may be English). These helpers show the
 * name in the active language and fall back to the raw value when there is
 * no match, so unknown / free-text values are never lost.
 */

type Named = { name: string; bn_name: string };

type Lookup = { toEn: Map<string, string>; toBn: Map<string, string> };

function buildLookup(list: Named[]): Lookup {
  const toEn = new Map<string, string>();
  const toBn = new Map<string, string>();
  for (const item of list) {
    // keep the first entry when a name repeats (e.g. several "Sadar" upazilas)
    if (!toEn.has(item.bn_name)) toEn.set(item.bn_name, item.name);
    if (!toBn.has(item.name.toLowerCase()))
      toBn.set(item.name.toLowerCase(), item.bn_name);
  }
  return { toEn, toBn };
}

let cache: { division: Lookup; district: Lookup; upazila: Lookup } | null =
  null;

function lookups() {
  if (!cache) {
    cache = {
      division: buildLookup(divisions),
      district: buildLookup(districts),
      upazila: buildLookup(upazilas),
    };
  }
  return cache;
}

export type LocationKind = "division" | "district" | "upazila";

export function localizeLocation(
  kind: LocationKind,
  value: string | null | undefined,
  locale: Locale,
): string {
  if (!value) return "";
  const { toEn, toBn } = lookups()[kind];
  if (locale === "en") return toEn.get(value) ?? value;
  return toBn.get(value.toLowerCase()) ?? value;
}
