import type { NominatimResult, POI, SOSResult, Point } from "../types/types";
import { haversineDistance } from "./utils";

// ── Overpass ──────────────────────────────────────────────────────────────────
export async function fetchOverpass(query: string): Promise<Response> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15_000);
  try {
    const res = await fetch(
      `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`,
      { signal: controller.signal },
    );
    if (!res.ok) throw new Error(`Overpass HTTP ${res.status}`);
    return res;
  } finally {
    clearTimeout(timeout);
  }
}

// ── SOS POIs ──────────────────────────────────────────────────────────────────
export async function fetchSOSPOIs(
  lat: number,
  lng: number,
): Promise<SOSResult> {
  const r = 0.05;
  const [s, n, w, e] = [lat - r, lat + r, lng - r, lng + r];
  const query = `[out:json][timeout:15];(
    node["amenity"="hospital"](${s},${w},${n},${e});
    way["amenity"="hospital"](${s},${w},${n},${e});
    node["amenity"="police"](${s},${w},${n},${e});
    way["amenity"="police"](${s},${w},${n},${e});
    node["amenity"="fire_station"](${s},${w},${n},${e});
    way["amenity"="fire_station"](${s},${w},${n},${e});
  );out center;`;

  const res = await fetchOverpass(query);
  const data = await res.json();

  type OverpassEl = {
    id: number;
    lat?: number;
    lon?: number;
    center?: { lat: number; lon: number };
    tags?: Record<string, string>;
  };

  const hospitals: POI[] = [];
  const police: POI[] = [];
  const fire: POI[] = [];

  for (const el of data.elements as OverpassEl[]) {
    const poiLat = el.lat ?? el.center?.lat ?? 0;
    const poiLng = el.lon ?? el.center?.lon ?? 0;
    if (!poiLat || !poiLng) continue;
    const amenity = el.tags?.amenity ?? "";
    const poi: POI = {
      id: el.id,
      lat: poiLat,
      lng: poiLng,
      name: el.tags?.name ?? amenity,
      type:
        amenity === "hospital"
          ? "hospital"
          : amenity === "police"
            ? "police"
            : "fire",
      phone: el.tags?.phone ?? el.tags?.["contact:phone"],
      address: el.tags?.address,
    };
    if (amenity === "hospital") hospitals.push(poi);
    else if (amenity === "police") police.push(poi);
    else fire.push(poi);
  }

  const sortByDist = (arr: POI[]) =>
    arr.sort(
      (a, b) =>
        haversineDistance(lat, lng, a.lat, a.lng) -
        haversineDistance(lat, lng, b.lat, b.lng),
    );

  return {
    hospitals: sortByDist(hospitals),
    police: sortByDist(police),
    fire: sortByDist(fire),
  };
}

// ── Nominatim ─────────────────────────────────────────────────────────────────
export async function searchPlaces(query: string): Promise<NominatimResult[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8_000);
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&countrycodes=bd&limit=5`,
      { signal: controller.signal },
    );
    if (!res.ok) throw new Error(`Nominatim HTTP ${res.status}`);
    return res.json();
  } catch (err) {
    if ((err as Error).name !== "AbortError")
      console.error("[Nominatim] search failed:", err);
    return [];
  } finally {
    clearTimeout(timeout);
  }
}

// ── OSRM Route ────────────────────────────────────────────────────────────────
export async function fetchRoute(
  start: Point,
  dest: Point,
  signal?: AbortSignal,
): Promise<[number, number][] | null> {
  const res = await fetch(
    `https://router.project-osrm.org/route/v1/driving/${start.lng},${start.lat};${dest.lng},${dest.lat}?overview=full&geometries=geojson`,
    { signal },
  );
  if (!res.ok) throw new Error(`OSRM HTTP ${res.status}`);
  const data = await res.json();
  return data?.routes?.[0]?.geometry?.coordinates as [number, number][] | null;
}

// ── Supabase nearby reports ───────────────────────────────────────────────────
export async function fetchNearbyReports(lat: number, lng: number) {
  const { createClient } = await import("@supabase/supabase-js");
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL as string,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY as string,
  );
  const { data, error } = await supabase.rpc("nearby_reports", {
    lat,
    lng,
    radius_meters: 5000,
  });
  if (error) throw new Error(error.message);
  return data;
}
