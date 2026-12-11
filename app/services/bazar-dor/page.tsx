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

import dynamic from "next/dynamic";

const DistrictPriceMap = dynamic(
  () => import("@/components/services/DistrictMap"),
  {
    loading: () => (
      <div className="p-6 text-center text-sm text-gray-500">
        মানচিত্র লোড হচ্ছে...
      </div>
    ),
  },
);
export const metadata = {
  title: "পণ্যমূল্য বিশ্লেষণ | CGCP",
  description:
    "বাংলাদেশের নিত্যপ্রয়োজনীয় পণ্যের মূল্য তুলনা করুন এবং সরবরাহ সংকট চিহ্নিত করুন।",
};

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
