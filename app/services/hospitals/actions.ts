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

import { createClient } from "@/lib/supabase/server";
import { getT } from "@/lib/i18n/server";

const PAGE_SIZE = 20;

const HOSPITAL_COLUMNS =
  "id, name, type, phone, emergency_phone, address, division, district, upazila, beds, has_emergency, latitude, longitude";

export interface HospitalQueryParams {
  page: number;
  search?: string;
  emergencyOnly?: boolean;
  nearbyOnly?: boolean;
  userLocation?: { lat: number; lng: number } | null;
  favoritesOnly?: boolean;
  favorites?: string[];
}

export interface HospitalResult {
  id: string;
  name: string;
  type: string | null;
  phone: string | null;
  emergency_phone: string | null;
  address: string | null;
  division: string | null;
  district: string | null;
  upazila: string | null;
  beds: number | null;
  has_emergency: boolean | null;
  latitude: number | null;
  longitude: number | null;
  distance?: number;
  review_count: number;
  avg_rating: number | null;
}

export interface GetHospitalsPageResponse {
  data: HospitalResult[];
  hasMore: boolean;
  total?: number;
}

type HospitalBase = Omit<HospitalResult, "review_count" | "avg_rating">;
type ServerClient = Awaited<ReturnType<typeof createClient>>;

async function attachReviewStats(
  supabase: ServerClient,
  hospitals: HospitalBase[],
): Promise<HospitalResult[]> {
  if (hospitals.length === 0) return [];

  const { data } = await supabase
    .from("hospital_reviews")
    .select("hospital_id, rating")
    .in(
      "hospital_id",
      hospitals.map((h) => h.id),
    );

  const stats = new Map<string, { sum: number; count: number }>();
  data?.forEach((r) => {
    const current = stats.get(r.hospital_id) ?? { sum: 0, count: 0 };
    current.sum += r.rating;
    current.count += 1;
    stats.set(r.hospital_id, current);
  });

  return hospitals.map((h) => {
    const s = stats.get(h.id);
    return {
      ...h,
      review_count: s?.count ?? 0,
      avg_rating: s ? Math.round((s.sum / s.count) * 10) / 10 : null,
    };
  });
}

export async function getHospitalsPage(
  params: HospitalQueryParams,
): Promise<GetHospitalsPageResponse> {
  const supabase = await createClient();
  const t = await getT();
  const from = params.page * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  try {
    if (params.nearbyOnly && params.userLocation) {
      const { data, error } = await supabase.rpc("nearby_hospitals", {
        user_lat: params.userLocation.lat,
        user_lng: params.userLocation.lng,
        page_limit: PAGE_SIZE,
        page_offset: from,
        emergency_only: params.emergencyOnly ?? false,
        search_term: params.search?.trim() ?? undefined,
      });

      if (error) {
        console.error("RPC error:", error);
        throw new Error(t("hosp.errNearby"));
      }

      const base = (data ?? []) as unknown as HospitalBase[];
      const hospitals = await attachReviewStats(supabase, base);

      return {
        data: hospitals,
        hasMore: hospitals.length === PAGE_SIZE,
      };
    }

    if (params.favoritesOnly) {
      if (!params.favorites || params.favorites.length === 0) {
        return { data: [], hasMore: false, total: 0 };
      }
    }

    let query = supabase
      .from("hospitals")
      .select(HOSPITAL_COLUMNS, { count: "exact" })
      .eq("is_active", true)
      .order("name")
      .range(from, to);

    if (params.emergencyOnly) {
      query = query.eq("has_emergency", true);
    }

    if (params.favoritesOnly && params.favorites) {
      query = query.in("id", params.favorites);
    }

    const term = (params.search ?? "").replace(/[,()%*\\]/g, " ").trim();
    if (term) {
      query = query.or(
        `name.ilike.%${term}%,` +
          `district.ilike.%${term}%,` +
          `upazila.ilike.%${term}%,` +
          `address.ilike.%${term}%,` +
          `type.ilike.%${term}%`,
      );
    }

    const { data, error, count } = await query;

    if (error) {
      console.error("Query error:", error);
      throw new Error(t("hosp.errList"));
    }

    const rows = (data ?? []) as unknown as HospitalBase[];
    const hospitals = await attachReviewStats(supabase, rows);
    const total = count ?? 0;

    return {
      data: hospitals,
      hasMore: from + rows.length < total,
      total,
    };
  } catch (error) {
    console.error("getHospitalsPage error:", error);
    throw error;
  }
}
