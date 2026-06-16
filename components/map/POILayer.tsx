"use client";

import { useEffect, useRef, useCallback } from "react";
import { useMap, useMapEvents } from "react-leaflet";
import type { POI, ActiveLayers } from "./types/types";
import { fetchOverpass } from "./lib/api";

type Props = {
  activeLayers: ActiveLayers;
  onPOIFetched: (p: POI[]) => void;
};

export function POILayer({ activeLayers, onPOIFetched }: Props) {
  const map = useMap();
  const fetchingRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchPOIs = useCallback(async () => {
    if (!map || fetchingRef.current) return;
    if (map.getZoom() < 10) {
      onPOIFetched([]);
      return;
    }

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      abortRef.current?.abort();
      abortRef.current = new AbortController();

      const b = map.getBounds();
      const [s, n, w, e] = [
        b.getSouth(),
        b.getNorth(),
        b.getWest(),
        b.getEast(),
      ];

      const q: string[] = [];
      if (activeLayers.hospital)
        q.push(
          `node["amenity"="hospital"](${s},${w},${n},${e});way["amenity"="hospital"](${s},${w},${n},${e});`,
        );
      if (activeLayers.police)
        q.push(
          `node["amenity"="police"](${s},${w},${n},${e});way["amenity"="police"](${s},${w},${n},${e});`,
        );
      if (activeLayers.fire)
        q.push(
          `node["amenity"="fire_station"](${s},${w},${n},${e});way["amenity"="fire_station"](${s},${w},${n},${e});`,
        );

      if (!q.length) {
        onPOIFetched([]);
        return;
      }

      const query = `[out:json][timeout:15];(${q.join("")});out center;`;
      fetchingRef.current = true;

      try {
        const res = await fetchOverpass(query);
        const text = await res.text();
        if (!text.trim().startsWith("{")) return;

        const data = JSON.parse(text);
        type OverpassEl = {
          id: number;
          lat?: number;
          lon?: number;
          center?: { lat: number; lon: number };
          tags?: { name?: string; amenity?: string };
        };

        const pois: POI[] = (data.elements as OverpassEl[])
          .map((el) => {
            const lat = el.lat ?? el.center?.lat ?? 0;
            const lng = el.lon ?? el.center?.lon ?? 0;
            const amenity = el.tags?.amenity ?? "";
            const type: POI["type"] =
              amenity === "hospital"
                ? "hospital"
                : amenity === "police"
                  ? "police"
                  : "fire";
            return { id: el.id, lat, lng, name: el.tags?.name ?? type, type };
          })
          .filter((p) => p.lat !== 0 && p.lng !== 0);

        onPOIFetched(pois);
      } catch (err) {
        if ((err as Error).name !== "AbortError")
          console.error("[POILayer] fetch failed:", err);
      } finally {
        fetchingRef.current = false;
      }
    }, 600);
  }, [map, activeLayers, onPOIFetched]);

  useMapEvents({ moveend: fetchPOIs, zoomend: fetchPOIs });

  useEffect(() => {
    fetchPOIs();
    return () => {
      timerRef.current && clearTimeout(timerRef.current);
      abortRef.current?.abort();
    };
  }, [activeLayers, fetchPOIs]);

  return null;
}
