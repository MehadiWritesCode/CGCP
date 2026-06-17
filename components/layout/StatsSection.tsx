"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

interface PublicStats {
  total_reports: number;
  resolved_reports: number;
  total_citizens: number;
  resolution_rate: number;
}

function toBengaliNumber(n: number): string {
  const bengaliDigits = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(n).replace(/\d/g, (d) => bengaliDigits[parseInt(d)]);
}

function formatStat(value: number, isPercent = false): string {
  if (isPercent) return `${toBengaliNumber(Math.round(value))}%`;
  if (value >= 1000) {
    return `${toBengaliNumber(Math.floor(value / 1000) * 1000)}+`;
  }
  return toBengaliNumber(value);
}

export default function StatsSection() {
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      const supabase = createClient();
      try {
        const { data, error } = await supabase.rpc("fn_get_public_stats");
        if (error) throw error;
        setStats(data as unknown as PublicStats);
      } catch (err) {
        console.error("Failed to fetch public stats:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  const statItems = stats
    ? [
        { label: "মোট রিপোর্ট", value: formatStat(stats.total_reports) },
        { label: "সমাধান হয়েছে", value: formatStat(stats.resolved_reports) },
        { label: "নিবন্ধিত নাগরিক", value: formatStat(stats.total_citizens) },
        {
          label: "সমাধানের হার",
          value: formatStat(stats.resolution_rate, true),
        },
      ]
    : [];

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-6 sm:pb-10">
      <div className="bg-green-600 rounded-2xl py-8 sm:py-10 px-6">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="h-8 bg-green-500 rounded w-24 mx-auto mb-2" />
                <div className="h-4 bg-green-500 rounded w-20 mx-auto" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {statItems.map((s) => (
              <div key={s.label}>
                <p className="text-2xl sm:text-3xl  font-bold text-white">
                  {s.value}
                </p>
                <p className="text-green-200 text-xs sm:text-sm mt-1">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
