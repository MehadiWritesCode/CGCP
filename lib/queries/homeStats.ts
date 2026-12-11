import "server-only";

import { unstable_cache } from "next/cache";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

export interface HomeStats {
  total_reports: number;
  resolved_reports: number;
  total_citizens: number;
  resolution_rate: number;
}

const fetchHomeStats = unstable_cache(
  async (): Promise<HomeStats> => {
    const supabase = createClient<Database>(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );

    const { data, error } = await supabase.rpc("fn_get_public_stats");
    if (error) throw new Error(error.message);

    return data as unknown as HomeStats;
  },
  ["home-public-stats"],
  { revalidate: 300, tags: ["public-stats"] },
);

export async function getHomeStats(): Promise<HomeStats | null> {
  try {
    return await fetchHomeStats();
  } catch (err) {
    console.error("Failed to fetch public stats:", err);
    return null;
  }
}
