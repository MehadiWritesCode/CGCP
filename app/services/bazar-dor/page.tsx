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

import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { getT } from "@/lib/i18n/server";
import PriceMapLoading from "@/components/services/PriceMapLoading";

import dynamic from "next/dynamic";

const DistrictPriceMap = dynamic(
  () => import("@/components/services/DistrictMap"),
  {
    loading: () => <PriceMapLoading />,
  },
);

export async function generateMetadata(): Promise<Metadata> {
  const t = await getT();
  return {
    title: t("bazar.metaTitle"),
    description: t("bazar.metaDesc"),
  };
}

export const revalidate = 300;

type DistrictItem = {
  id: number;
  item_name: string;
  category: string;
  unit: string;
  avg_price: number | null;
  min_price: number | null;
  max_price: number | null;
  price_type: string | null;
  price_date: string | null;
  district: string | null;
};

export default async function DistrictMapPage() {
  const supabase = await createClient();

  const { data: items, error } = await supabase
    .from("bazar_dor")
    .select(
      "id, item_name, category, unit, avg_price, min_price, max_price, price_type, price_date, district",
    )
    .order("item_name");

  if (error) {
    console.error("Supabase error:", error);
    return <DistrictPriceMap liveItems={[]} />;
  }

  const filtered = (items ?? []).filter(
    (r) => r.avg_price !== null || r.min_price !== null || r.max_price !== null,
  );

  return <DistrictPriceMap liveItems={filtered as DistrictItem[]} />;
}
