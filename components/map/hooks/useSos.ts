"use client";

import { useState, useCallback } from "react";
import type { Map as LeafletMap } from "leaflet";
import type { POI, SOSResult, Point } from "../types/types";
import { fetchSOSPOIs } from "../lib/api";

export type SOSState = {
  open: boolean;
  loading: boolean;
  result: SOSResult | null;
  userLat: number;
  userLng: number;
  selectedPOI: POI | null;
  poiMarkers: POI[];
};

export function useSOS(mapInstance: LeafletMap | null) {
  const [state, setState] = useState<SOSState>({
    open: false,
    loading: false,
    result: null,
    userLat: 0,
    userLng: 0,
    selectedPOI: null,
    poiMarkers: [],
  });

  const trigger = useCallback(() => {
    if (!navigator.geolocation) return;

    setState((s) => ({
      ...s,
      open: true,
      loading: true,
      result: null,
      poiMarkers: [],
      selectedPOI: null,
    }));

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setState((s) => ({ ...s, userLat: lat, userLng: lng }));
        mapInstance?.flyTo([lat, lng], 15, { duration: 1.0 });

        try {
          const result = await fetchSOSPOIs(lat, lng);
          setState((s) => ({
            ...s,
            result,
            loading: false,
            poiMarkers: [...result.hospitals, ...result.police, ...result.fire],
          }));
        } catch (err) {
          console.error("[useSOS] fetch failed:", err);
          setState((s) => ({
            ...s,
            result: { hospitals: [], police: [], fire: [] },
            loading: false,
          }));
        }
      },
      (err) => {
        console.warn("[useSOS] geolocation error:", err.message);
        setState((s) => ({ ...s, open: false, loading: false }));
      },
      { timeout: 10_000 },
    );
  }, [mapInstance]);

  const selectPOI = useCallback(
    (poi: POI) => {
      mapInstance?.flyTo([poi.lat, poi.lng], 17, { duration: 1.0 });
      setState((s) => ({ ...s, selectedPOI: poi }));
    },
    [mapInstance],
  );

  const close = useCallback(() => {
    setState((s) => ({ ...s, open: false, selectedPOI: null, poiMarkers: [] }));
  }, []);

  const routeStart = state.userLat
    ? ({
        lat: state.userLat,
        lng: state.userLng,
        label: "আপনার অবস্থান",
      } as Point)
    : null;
  const routeDest = state.selectedPOI
    ? ({
        lat: state.selectedPOI.lat,
        lng: state.selectedPOI.lng,
        label: state.selectedPOI.name,
      } as Point)
    : null;

  return { sosState: state, trigger, selectPOI, close, routeStart, routeDest };
}
