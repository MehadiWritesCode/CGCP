"use client";

import { useEffect } from "react";
import { useMap } from "react-leaflet";
import type { Map as LeafletMap } from "leaflet";
import { CRIME_CATEGORIES } from "./lib/constants";
import type { CGCPReport } from "./types/types";

type Props = {
  reports: CGCPReport[];
  L: typeof import("leaflet") | null;
};

export function HeatmapLayer({ reports, L }: Props) {
  const map = useMap();

  useEffect(() => {
    if (!map || !L || !reports.length) return;
    let heatLayer: { remove: () => void } | null = null;

    import("leaflet.heat")
      .then(() => {
        const points = reports
          .filter(
            (r) =>
              r.sub_category &&
              (CRIME_CATEGORIES as readonly string[]).includes(r.sub_category),
          )
          .map(
            (r) =>
              [r.latitude, r.longitude, r.is_emergency ? 1.0 : 0.5] as [
                number,
                number,
                number,
              ],
          );
        if (!points.length) return;
        heatLayer = (
          L as typeof L & {
            heatLayer: (
              pts: [number, number, number][],
              opts: object,
            ) => { addTo: (m: LeafletMap) => { remove: () => void } };
          }
        )
          .heatLayer(points, {
            radius: 28,
            blur: 22,
            maxZoom: 17,
            gradient: { 0.2: "#60a5fa", 0.5: "#f97316", 0.8: "#ef4444" },
          })
          .addTo(map);
      })
      .catch((err) => console.error("[HeatmapLayer] load failed:", err));

    return () => {
      try {
        heatLayer?.remove();
      } catch {
        /* already removed */
      }
    };
  }, [map, L, reports]);

  return null;
}
