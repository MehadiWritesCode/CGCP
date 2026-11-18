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

const PAGE_SIZE = 20;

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
}

export interface GetHospitalsPageResponse {
  data: HospitalResult[];
  hasMore: boolean;
  total?: number;
}

export async function getHospitalsPage(
  params: HospitalQueryParams,
): Promise<GetHospitalsPageResponse> {
  const supabase = await createClient();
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
        throw new Error("নিকটতম হাসপাতাল খুঁজতে সমস্যা হয়েছে");
      }

      const hospitals = (data ?? []).map((h) => ({
        ...h,
        distance: h.distance,
      })) as HospitalResult[];

      return {
        data: hospitals,
        hasMore: hospitals.length === PAGE_SIZE,
      };
    }

    if (params.favoritesOnly) {
      if (!params.favorites || params.favorites.length === 0) {
        return { data: [], hasMore: false };
      }
    }

    let query = supabase
      .from("hospitals")
      .select("*", { count: "exact" })
      .eq("is_active", true)
      .order("name")
      .range(from, to);

    if (params.emergencyOnly) {
      query = query.eq("has_emergency", true);
    }

    if (params.favoritesOnly) {
      query = query.in("id", params.favorites!);
    }

    if (params.search?.trim()) {
      const searchTerm = params.search.trim();
      query = query.or(
        `name.ilike.%${searchTerm}%,` +
          `district.ilike.%${searchTerm}%,` +
          `upazila.ilike.%${searchTerm}%,` +
          `address.ilike.%${searchTerm}%,` +
          `type.ilike.%${searchTerm}%`,
      );
    }

    const { data, error, count } = await query;

    if (error) {
      console.error("Query error:", error);
      throw new Error("হাসপাতাল তালিকা আনতে সমস্যা হয়েছে");
    }

    return {
      data: (data ?? []) as HospitalResult[],
      hasMore: (data?.length ?? 0) === PAGE_SIZE,
      total: count ?? 0,
    };
  } catch (error) {
    console.error("getHospitalsPage error:", error);
    throw error;
  }
}

/**
 * Get total count of hospitals matching filters
 */
export async function getHospitalsCount(
  params: Omit<HospitalQueryParams, "page">,
): Promise<number> {
  const supabase = await createClient();

  try {
    let query = supabase
      .from("hospitals")
      .select("id", { count: "exact" })
      .eq("is_active", true);

    if (params.emergencyOnly) {
      query = query.eq("has_emergency", true);
    }

    if (params.favoritesOnly) {
      if (!params.favorites || params.favorites.length === 0) {
        return 0;
      }
      query = query.in("id", params.favorites);
    }

    if (params.search?.trim()) {
      const searchTerm = params.search.trim();
      query = query.or(
        `name.ilike.%${searchTerm}%,` +
          `district.ilike.%${searchTerm}%,` +
          `upazila.ilike.%${searchTerm}%,` +
          `address.ilike.%${searchTerm}%,` +
          `type.ilike.%${searchTerm}%`,
      );
    }

    const { count, error } = await query;

    if (error) {
      console.error("Count error:", error);
      return 0;
    }

    return count ?? 0;
  } catch (error) {
    console.error("getHospitalsCount error:", error);
    return 0;
  }
}
