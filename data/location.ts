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

import divisionsData from "./divisions.json";
import districtsData from "./districts.json";
import upazilasData from "./upazilas.json";

export interface Division {
  id: string;
  name: string;
  bn_name: string;
}

export interface District {
  id: string;
  division_id: string;
  name: string;
  bn_name: string;
}

export interface Upazila {
  id: string;
  district_id: string;
  name: string;
  bn_name: string;
}

export interface Union {
  id: string;
  name: string;
  bn_name: string;
}

export const divisions = divisionsData as Division[];
export const districts = districtsData as District[];
export const upazilas = upazilasData as Upazila[];

// Unions (~570KB total) are NOT bundled. They are split per upazila into
// public/data/unions/<upazilaId>.json (see scripts/split-location-data.mjs)
// and fetched only when an upazila is selected.
const unionCache = new Map<string, Union[]>();
const unionInflight = new Map<string, Promise<Union[]>>();

export async function loadUnions(upazilaId: string): Promise<Union[]> {
  const cached = unionCache.get(upazilaId);
  if (cached) return cached;

  const inflight = unionInflight.get(upazilaId);
  if (inflight) return inflight;

  const promise = fetch(`/data/unions/${encodeURIComponent(upazilaId)}.json`)
    .then((res) => {
      // Some upazilas (e.g. city areas) have no unions -> no file -> empty list
      if (res.status === 404) return [] as Union[];
      if (!res.ok) throw new Error(`Failed to load unions (${res.status})`);
      return res.json() as Promise<Union[]>;
    })
    .then((list) => {
      unionCache.set(upazilaId, list);
      return list;
    })
    .finally(() => unionInflight.delete(upazilaId));

  unionInflight.set(upazilaId, promise);
  return promise;
}
