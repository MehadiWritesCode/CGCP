import { useEffect, useState, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Tables } from "@/types/database.types";

type Report = Tables<"reports">;

export function useNearbyAlerts(userLat: number, userLng: number) {
  const [alerts, setAlerts] = useState<Report[]>([]);
  const supabase = createClient();

  const dismissAlert = useCallback((id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
  }, []);

  useEffect(() => {
    if (!userLat || !userLng) return;

    const channel = supabase
      .channel("nearby-alerts")
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "reports" },
        async (payload) => {
          const newReport = payload.new as Report;

          const { data } = await supabase.rpc("nearby_reports", {
            lat: userLat,
            lng: userLng,
            radius_meters: 500,
          });

          const isNearby = data?.some((r: Report) => r.id === newReport.id);
          if (isNearby) {
            setAlerts((prev) => [newReport, ...prev].slice(0, 5));
            setTimeout(() => {
              setAlerts((prev) => prev.filter((a) => a.id !== newReport.id));
            }, 5000);
          }
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [userLat, userLng]);
  return { alerts, dismissAlert };
}
