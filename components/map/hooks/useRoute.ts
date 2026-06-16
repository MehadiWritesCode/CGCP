"use client";

import { useState, useEffect, useRef } from "react";
import type { LatLngExpression } from "leaflet";
import type { Point } from "../types/types";
import { fetchRoute } from "../lib/api";

export function useRoute(startPoint: Point | null, destPoint: Point | null) {
  const [routeCoords, setRouteCoords] = useState<LatLngExpression[]>([]);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!startPoint || !destPoint) {
      setRouteCoords([]);
      return;
    }

    abortRef.current?.abort();
    abortRef.current = new AbortController();

    (async () => {
      try {
        const coords = await fetchRoute(
          startPoint,
          destPoint,
          abortRef.current!.signal,
        );
        if (coords) {
          setRouteCoords(coords.map(([lng, lat]) => [lat, lng]));
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError")
          console.error("[useRoute] failed:", err);
      }
    })();

    return () => abortRef.current?.abort();
  }, [startPoint, destPoint]);

  return { routeCoords };
}
