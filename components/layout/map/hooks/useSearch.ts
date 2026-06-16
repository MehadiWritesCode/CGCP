"use client";

import { useState, useRef, useCallback } from "react";
import type { Map as LeafletMap } from "leaflet";
import type { NominatimResult, Point } from "../types/types";
import { searchPlaces, fetchNearbyReports } from "../lib/api";

export function useSearch(
  mapInstance: LeafletMap | null,
  onReportsLoaded: (reports: unknown[]) => void,
) {
  const [startQuery, setStartQuery] = useState("");
  const [destQuery, setDestQuery] = useState("");
  const [startSuggestions, setStartSuggestions] = useState<NominatimResult[]>(
    [],
  );
  const [destSuggestions, setDestSuggestions] = useState<NominatimResult[]>([]);
  const [startPoint, setStartPoint] = useState<Point | null>(null);
  const [destPoint, setDestPoint] = useState<Point | null>(null);
  const [showDest, setShowDest] = useState(false);
  const [locating, setLocating] = useState(false);

  const startDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  const destDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  const loadReports = useCallback(
    async (lat: number, lng: number) => {
      try {
        const data = await fetchNearbyReports(lat, lng);
        onReportsLoaded(data ?? []);
      } catch (err) {
        console.error("[useSearch] fetchNearbyReports:", err);
      }
    },
    [onReportsLoaded],
  );

  const handleStartInput = (v: string) => {
    setStartQuery(v);
    if (startDebounce.current) clearTimeout(startDebounce.current);
    if (v.trim().length < 3) {
      setStartSuggestions([]);
      return;
    }
    startDebounce.current = setTimeout(async () => {
      setStartSuggestions(await searchPlaces(v));
    }, 400);
  };

  const handleDestInput = (v: string) => {
    setDestQuery(v);
    if (destDebounce.current) clearTimeout(destDebounce.current);
    if (v.trim().length < 3) {
      setDestSuggestions([]);
      return;
    }
    destDebounce.current = setTimeout(async () => {
      setDestSuggestions(await searchPlaces(v));
    }, 400);
  };

  const handleSelectStart = (place: NominatimResult) => {
    const lat = parseFloat(place.lat),
      lng = parseFloat(place.lon);
    setStartPoint({ lat, lng, label: place.display_name });
    setStartQuery(place.display_name);
    setStartSuggestions([]);
    loadReports(lat, lng);
    if (!destPoint) mapInstance?.flyTo([lat, lng], 15, { duration: 1.2 });
  };

  const handleSelectDest = (place: NominatimResult) => {
    const lat = parseFloat(place.lat),
      lng = parseFloat(place.lon);
    setDestPoint({ lat, lng, label: place.display_name });
    setDestQuery(place.display_name);
    setDestSuggestions([]);
  };

  const handleLocateMe = () => {
    if (!navigator.geolocation) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setStartPoint({ lat, lng, label: "আপনার অবস্থান" });
        setStartQuery("আপনার অবস্থান");
        setStartSuggestions([]);
        loadReports(lat, lng);
        mapInstance?.flyTo([lat, lng], 15, { duration: 1.2 });
        setLocating(false);
      },
      (err) => {
        console.warn("[useSearch] geolocation:", err.message);
        setLocating(false);
      },
      { timeout: 10_000, maximumAge: 30_000 },
    );
  };

  const clearDest = () => {
    setShowDest(false);
    setDestQuery("");
    setDestPoint(null);
    setDestSuggestions([]);
  };

  return {
    startQuery,
    destQuery,
    startSuggestions,
    destSuggestions,
    startPoint,
    destPoint,
    showDest,
    setShowDest,
    locating,
    handleStartInput,
    handleDestInput,
    handleSelectStart,
    handleSelectDest,
    handleLocateMe,
    clearDest,
  };
}
