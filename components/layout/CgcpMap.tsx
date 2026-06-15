"use client";

import {
  useState,
  useRef,
  useCallback,
  useEffect,
  ErrorInfo,
  Component,
  ReactNode,
} from "react";
import dynamic from "next/dynamic";
import type { Map as LeafletMap, LatLngExpression } from "leaflet";
import { useMap, useMapEvents } from "react-leaflet";
import {
  Search,
  Navigation,
  Flame,
  X,
  MapPin,
  ChevronDown,
  AlertTriangle,
} from "lucide-react";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";

// ── Dynamic imports (SSR-safe) ─────────────────────────────────────────────────
const MapContainer = dynamic(
  () => import("react-leaflet").then((m) => m.MapContainer),
  { ssr: false },
);
const TileLayer = dynamic(
  () => import("react-leaflet").then((m) => m.TileLayer),
  { ssr: false },
);
const Marker = dynamic(() => import("react-leaflet").then((m) => m.Marker), {
  ssr: false,
});
const Popup = dynamic(() => import("react-leaflet").then((m) => m.Popup), {
  ssr: false,
});
const Polyline = dynamic(
  () => import("react-leaflet").then((m) => m.Polyline),
  { ssr: false },
);
const ZoomControl = dynamic(
  () => import("react-leaflet").then((m) => m.ZoomControl),
  { ssr: false },
);
const MarkerClusterGroup = dynamic(() => import("react-leaflet-cluster"), {
  ssr: false,
});

// ── Constants ──────────────────────────────────────────────────────────────────
const DHAKA_CENTER: [number, number] = [23.8103, 90.4125];
const CRIME_CATEGORIES = [
  "murder",
  "robbery",
  "theft",
  "rape",
  "assault",
  "threat",
  "kidnapping",
  "fraud",
  "drug",
  "vandalism",
  "crime_other",
] as const;

const LAYER_CONFIG = [
  { key: "hospital", label: "হাসপাতাল", emoji: "🏥", color: "#E24B4A" },
  { key: "police", label: "থানা", emoji: "🚔", color: "#1a3c8f" },
  { key: "fire", label: "ফায়ার", emoji: "🚒", color: "#f97316" },
] as const;

const POI_DEFS = {
  hospital: { bg: "#E24B4A", emoji: "🏥" },
  police: { bg: "#1a3c8f", emoji: "🚔" },
  fire: { bg: "#f97316", emoji: "🚒" },
} as const;

// ── Types ──────────────────────────────────────────────────────────────────────
type NominatimResult = {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
};

type CGCPReport = {
  id: string;
  title: string;
  sub_category: string | null;
  status: string;
  is_emergency: boolean;
  latitude: number;
  longitude: number;
  address: string | null;
  upvote_count?: number;
};

type POI = {
  id: number;
  lat: number;
  lng: number;
  name: string;
  type: "hospital" | "police" | "fire";
  phone?: string;
  address?: string;
};

type Point = { lat: number; lng: number; label: string };

type SOSResult = {
  hospitals: POI[];
  police: POI[];
  fire: POI[];
};

// ── Error Boundary ─────────────────────────────────────────────────────────────
class MapErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("[CGCPMap] Uncaught error:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center w-full h-full bg-gray-50 text-gray-500 gap-3 p-6 text-center">
          <AlertTriangle className="w-8 h-8 text-red-400" />
          <p className="text-sm font-medium">ম্যাপ লোড করতে সমস্যা হয়েছে।</p>
          <button
            onClick={() => this.setState({ hasError: false, error: null })}
            className="text-xs px-4 py-2 bg-white border border-gray-200 rounded-xl shadow-sm hover:bg-gray-50 transition-colors"
          >
            আবার চেষ্টা করুন
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

// ── Utilities ──────────────────────────────────────────────────────────────────
function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getMarkerColor(report: CGCPReport): string {
  if (report.is_emergency) return "#E24B4A";
  if (report.status === "resolved" || report.status === "closed")
    return "#1D9E75";
  return "#378ADD";
}

function getStatusBadge(
  status: string,
  isEmergency: boolean,
): { label: string; color: string } {
  if (isEmergency) return { label: "জরুরি", color: "bg-red-100 text-red-700" };
  if (status === "resolved")
    return { label: "সমাধান", color: "bg-green-100 text-green-700" };
  if (status === "in_progress")
    return { label: "প্রক্রিয়াধীন", color: "bg-blue-100 text-blue-700" };
  if (status === "assigned")
    return { label: "নির্ধারিত", color: "bg-purple-100 text-purple-700" };
  return { label: "অপেক্ষমান", color: "bg-gray-100 text-gray-600" };
}

// ── Leaflet icon factories ─────────────────────────────────────────────────────
function createPOIIcon(
  L: typeof import("leaflet"),
  type: "hospital" | "police" | "fire",
) {
  const { bg, emoji } = POI_DEFS[type];
  return new L.DivIcon({
    className: "",
    html: `<div style="background:${bg};width:38px;height:38px;border-radius:50%;border:3px solid white;box-shadow:0 4px 12px rgba(0,0,0,0.25);display:flex;align-items:center;justify-content:center;font-size:18px;">${emoji}</div>`,
    iconSize: [38, 38],
    iconAnchor: [19, 19],
    popupAnchor: [0, -22],
  });
}

function createReportIcon(
  L: typeof import("leaflet"),
  color: string,
  isEmergency: boolean,
) {
  const size = isEmergency ? 18 : 14;
  const pulse = isEmergency
    ? `<div style="position:absolute;width:${size + 10}px;height:${size + 10}px;border-radius:50%;background:${color}22;animation:cgcp-pulse 1.5s infinite;top:50%;left:50%;transform:translate(-50%,-50%)"></div>`
    : "";
  return new L.DivIcon({
    className: "",
    html: `<div style="position:relative;width:${size}px;height:${size}px;">${pulse}<div style="position:relative;background:${color};width:${size}px;height:${size}px;border-radius:50%;border:2.5px solid white;box-shadow:0 2px 8px ${color}66;z-index:1;"></div></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

// ── API helpers ────────────────────────────────────────────────────────────────
async function fetchOverpass(query: string): Promise<Response> {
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

async function fetchSOSPOIs(lat: number, lng: number): Promise<SOSResult> {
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

// ── Heatmap layer ──────────────────────────────────────────────────────────────
function HeatmapLayer({
  reports,
  L,
}: {
  reports: CGCPReport[];
  L: typeof import("leaflet") | null;
}) {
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
        // layer may already be removed on unmount
      }
    };
  }, [map, L, reports]);

  return null;
}

// ── POI layer (viewport-aware) ─────────────────────────────────────────────────
function POILayer({
  activeLayers,
  onPOIFetched,
}: {
  activeLayers: Record<string, boolean>;
  onPOIFetched: (p: POI[]) => void;
}) {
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
        if ((err as Error).name !== "AbortError") {
          console.error("[POILayer] fetch failed:", err);
        }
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

// ── SOS Modal ─────────────────────────────────────────────────────────────────
function SOSModal({
  userLat,
  userLng,
  result,
  loading,
  onClose,
  onFlyTo,
}: {
  userLat: number;
  userLng: number;
  result: SOSResult | null;
  loading: boolean;
  onClose: () => void;
  onFlyTo: (lat: number, lng: number) => void;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setOpen(true), 10);
    return () => clearTimeout(id);
  }, []);

  const close = () => {
    setOpen(false);
    setTimeout(onClose, 220);
  };

  const sections = [
    {
      key: "hospitals" as const,
      label: "হাসপাতাল",
      emoji: "🏥",
      color: "#E24B4A",
    },
    { key: "police" as const, label: "থানা", emoji: "🚔", color: "#1a3c8f" },
    {
      key: "fire" as const,
      label: "ফায়ার স্টেশন",
      emoji: "🚒",
      color: "#f97316",
    },
  ];

  return (
    <div
      className="absolute inset-0 z-[3000] flex items-end transition-opacity duration-200"
      style={{
        background: "rgba(0,0,0,0.55)",
        opacity: open ? 1 : 0,
      }}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div
        className="w-full bg-white overflow-y-auto transition-transform duration-300 ease-out"
        style={{
          borderRadius: "20px 20px 0 0",
          maxHeight: "80dvh",
          boxShadow: "0 -4px 32px rgba(0,0,0,0.18)",
          transform: open ? "translateY(0)" : "translateY(100%)",
        }}
      >
        {/* Drag handle */}
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full bg-gray-200" />
        </div>

        {/* Header */}
        <div className="flex items-center justify-between px-5 pt-2 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-[#E24B4A]" />
            </div>
            <div>
              <p className="font-semibold text-[15px] text-gray-900 leading-tight">
                জরুরি সেবা
              </p>
              <p className="text-[12px] text-gray-400">কাছের সাহায্য</p>
            </div>
          </div>
          <button
            onClick={close}
            className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"
            aria-label="বন্ধ করুন"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-4 pb-8">
          {loading ? (
            <div className="flex flex-col items-center py-10 gap-3">
              <div
                className="w-9 h-9 rounded-full border-[3px] border-gray-100 border-t-[#E24B4A]"
                style={{ animation: "cgcp-spin 0.8s linear infinite" }}
              />
              <p className="text-sm text-gray-400">কাছের সেবা খোঁজা হচ্ছে...</p>
            </div>
          ) : result ? (
            sections.map(({ key, label, emoji, color }) => {
              const items = result[key];
              if (!items.length) return null;
              return (
                <div key={key} className="mb-5">
                  <div className="flex items-center gap-2 mb-2.5">
                    <span className="text-lg">{emoji}</span>
                    <span className="font-semibold text-sm" style={{ color }}>
                      {label}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    {items.slice(0, 3).map((poi) => {
                      const dist = haversineDistance(
                        userLat,
                        userLng,
                        poi.lat,
                        poi.lng,
                      );
                      return (
                        <div
                          key={poi.id}
                          className="border border-gray-100 rounded-2xl p-3 bg-gray-50/70"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-[13px] text-gray-900 leading-snug mb-0.5">
                                {poi.name}
                              </p>
                              <p className="text-[11px] text-gray-400">
                                {dist < 1
                                  ? `${Math.round(dist * 1000)} মিটার`
                                  : `${dist.toFixed(1)} কি.মি.`}{" "}
                                দূরে
                              </p>
                            </div>
                            <div className="flex gap-1.5 shrink-0">
                              <button
                                onClick={() => {
                                  onFlyTo(poi.lat, poi.lng);
                                  close();
                                }}
                                className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-gray-200 bg-white text-[12px] text-gray-700 hover:bg-gray-50 transition-colors"
                              >
                                <MapPin className="w-3 h-3" />
                                দেখুন
                              </button>
                              {poi.phone && (
                                <a
                                  href={`tel:${poi.phone}`}
                                  className="flex items-center px-3 py-1.5 rounded-lg text-white text-[12px] font-semibold no-underline"
                                  style={{ background: color }}
                                >
                                  কল
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })
          ) : (
            <p className="text-center text-sm text-gray-400 py-6">
              কোনো ফলাফল পাওয়া যায়নি।
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Bottom sheet (mobile report detail) ───────────────────────────────────────
function BottomSheet({
  report,
  onClose,
}: {
  report: CGCPReport | null;
  onClose: () => void;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (report) {
      const id = setTimeout(() => setOpen(true), 10);
      return () => clearTimeout(id);
    } else {
      setOpen(false);
    }
  }, [report]);

  if (!report) return null;
  const badge = getStatusBadge(report.status, report.is_emergency);

  return (
    <div
      className={`absolute bottom-0 left-0 right-0 z-[2000] transition-transform duration-300 ease-out ${
        open ? "translate-y-0" : "translate-y-full"
      }`}
      style={{
        borderRadius: "20px 20px 0 0",
        background: "white",
        boxShadow: "0 -4px 24px rgba(0,0,0,0.12)",
      }}
    >
      <div className="flex justify-center pt-3 pb-1">
        <div className="w-10 h-1 rounded-full bg-gray-200" />
      </div>
      <div className="px-5 pb-6 pt-2">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <span
              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium mb-1.5 ${badge.color}`}
            >
              {badge.label}
            </span>
            <h3 className="font-semibold text-gray-900 text-base leading-snug">
              {report.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              setTimeout(onClose, 300);
            }}
            className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 shrink-0"
            aria-label="বন্ধ করুন"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        {report.address && (
          <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-3">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            {report.address}
          </div>
        )}
        <div className="flex items-center gap-3 text-xs text-gray-500">
          {report.sub_category && (
            <span className="px-2 py-1 bg-gray-100 rounded-full capitalize">
              {report.sub_category.replace(/_/g, " ")}
            </span>
          )}
          {report.upvote_count !== undefined && (
            <span className="flex items-center gap-1">
              ▲ {report.upvote_count}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ── Nominatim search ──────────────────────────────────────────────────────────
async function searchPlaces(query: string): Promise<NominatimResult[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8_000);
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
        query,
      )}&countrycodes=bd&limit=5`,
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

// ── Main component ─────────────────────────────────────────────────────────────
export default function CGCPMap({
  fullScreen = false,
}: {
  fullScreen?: boolean;
}) {
  // Search
  const [startQuery, setStartQuery] = useState("");
  const [destQuery, setDestQuery] = useState("");
  const [startSuggestions, setStartSuggestions] = useState<NominatimResult[]>(
    [],
  );
  const [destSuggestions, setDestSuggestions] = useState<NominatimResult[]>([]);
  const [startPoint, setStartPoint] = useState<Point | null>(null);
  const [destPoint, setDestPoint] = useState<Point | null>(null);
  const [showDest, setShowDest] = useState(false);

  // Map
  const [routeCoords, setRouteCoords] = useState<LatLngExpression[]>([]);
  const [reports, setReports] = useState<CGCPReport[]>([]);
  const [pois, setPOIs] = useState<POI[]>([]);
  const [L, setL] = useState<typeof import("leaflet") | null>(null);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [mapInstance, setMapInstance] = useState<LeafletMap | null>(null);
  const [activeLayers, setActiveLayers] = useState({
    hospital: false,
    police: false,
    fire: false,
  });
  const [selectedReport, setSelectedReport] = useState<CGCPReport | null>(null);
  const [locating, setLocating] = useState(false);

  // SOS
  const [sosOpen, setSOSOpen] = useState(false);
  const [sosLoading, setSOSLoading] = useState(false);
  const [sosResult, setSOSResult] = useState<SOSResult | null>(null);
  const [sosUserLat, setSosUserLat] = useState(0);
  const [sosUserLng, setSosUserLng] = useState(0);
  const [sosPoiMarkers, setSosPoiMarkers] = useState<POI[]>([]);

  const startDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  const destDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  const routeAbort = useRef<AbortController | null>(null);

  // Load Leaflet
  useEffect(() => {
    import("leaflet")
      .then(setL)
      .catch((err) => console.error("[CGCPMap] Leaflet load failed:", err));
  }, []);

  // Fix map size after mount
  useEffect(() => {
    if (!mapInstance) return;
    const id = setTimeout(() => mapInstance.invalidateSize(), 100);
    return () => clearTimeout(id);
  }, [mapInstance]);

  // Fly to start point
  useEffect(() => {
    if (mapInstance && startPoint && !destPoint) {
      mapInstance.flyTo([startPoint.lat, startPoint.lng], 15, {
        duration: 1.2,
      });
    }
  }, [startPoint, destPoint, mapInstance]);

  // Route
  useEffect(() => {
    if (!startPoint || !destPoint) {
      setRouteCoords([]);
      return;
    }
    routeAbort.current?.abort();
    routeAbort.current = new AbortController();

    (async () => {
      try {
        const res = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${startPoint.lng},${startPoint.lat};${destPoint.lng},${destPoint.lat}?overview=full&geometries=geojson`,
          { signal: routeAbort.current!.signal },
        );
        if (!res.ok) throw new Error(`OSRM HTTP ${res.status}`);
        const data = await res.json();
        const coords = data?.routes?.[0]?.geometry?.coordinates as
          | [number, number][]
          | undefined;
        if (coords) {
          const latlngs: LatLngExpression[] = coords.map(([lng, lat]) => [
            lat,
            lng,
          ]);
          setRouteCoords(latlngs);
          if (mapInstance && L)
            mapInstance.fitBounds(L.latLngBounds(latlngs), {
              padding: [40, 40],
            });
        }
      } catch (err) {
        if ((err as Error).name !== "AbortError")
          console.error("[CGCPMap] route fetch failed:", err);
      }
    })();

    return () => routeAbort.current?.abort();
  }, [startPoint, destPoint, mapInstance, L]);

  // Supabase nearby reports
  const fetchNearbyReports = useCallback(async (lat: number, lng: number) => {
    try {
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
      if (error) {
        console.error("[CGCPMap] supabase RPC error:", error.message);
        return;
      }
      setReports((data as CGCPReport[]) ?? []);
    } catch (err) {
      console.error("[CGCPMap] fetchNearbyReports failed:", err);
    }
  }, []);

  // Handlers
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
    fetchNearbyReports(lat, lng);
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
        fetchNearbyReports(lat, lng);
        mapInstance?.flyTo([lat, lng], 15, { duration: 1.2 });
        setLocating(false);
      },
      (err) => {
        console.warn("[CGCPMap] geolocation error:", err.message);
        setLocating(false);
      },
      { timeout: 10_000, maximumAge: 30_000 },
    );
  };

  const handleSOS = () => {
    if (!navigator.geolocation) return;
    setSOSOpen(true);
    setSOSLoading(true);
    setSOSResult(null);
    setSosPoiMarkers([]);

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        setSosUserLat(lat);
        setSosUserLng(lng);
        mapInstance?.flyTo([lat, lng], 15, { duration: 1.0 });
        try {
          const result = await fetchSOSPOIs(lat, lng);
          setSOSResult(result);
          setSosPoiMarkers([
            ...result.hospitals,
            ...result.police,
            ...result.fire,
          ]);
        } catch (err) {
          console.error("[CGCPMap] SOS POI fetch failed:", err);
          setSOSResult({ hospitals: [], police: [], fire: [] });
        } finally {
          setSOSLoading(false);
        }
      },
      (err) => {
        console.warn("[CGCPMap] SOS geolocation error:", err.message);
        setSOSLoading(false);
        setSOSOpen(false);
      },
      { timeout: 10_000 },
    );
  };

  const toggleLayer = (key: string) =>
    setActiveLayers((prev) => ({
      ...prev,
      [key]: !prev[key as keyof typeof prev],
    }));

  const handlePOIFetched = useCallback(
    (fetched: POI[]) => setPOIs(fetched),
    [],
  );
  const allPOIMarkers = sosPoiMarkers.length > 0 ? sosPoiMarkers : pois;

  // ── Layout ─────────────────────────────────────────────────────────────────
  const wrapperClass = fullScreen
    ? "w-full h-full"
    : "w-full px-0 sm:px-6 lg:px-8 max-w-6xl mx-auto";

  const mapWrapClass = fullScreen
    ? "relative w-full overflow-hidden"
    : "relative w-full h-[85vh] sm:h-[400px] md:h-[560px] overflow-hidden border-0 sm:border sm:border-gray-200 rounded-none sm:rounded-2xl";

  const mapWrapStyle = fullScreen
    ? { height: "calc(100dvh - 48px)" }
    : undefined;

  return (
    <>
      <style>{`
        @keyframes cgcp-pulse {
          0%,100% { opacity:0.6; transform:translate(-50%,-50%) scale(1); }
          50%      { opacity:0;   transform:translate(-50%,-50%) scale(2); }
        }
        @keyframes cgcp-spin { to { transform: rotate(360deg); } }

        .leaflet-popup-content-wrapper {
          padding: 0 !important;
          border-radius: 14px !important;
          box-shadow: 0 8px 30px rgba(0,0,0,0.12) !important;
          overflow: hidden;
        }
        .leaflet-popup-content { margin: 0 !important; }
        .leaflet-popup-tip-container { display: none; }
        .marker-cluster {
          background: white !important;
          border: 2px solid #378ADD !important;
          box-shadow: 0 2px 8px rgba(55,138,221,0.3) !important;
        }
        .marker-cluster div {
          background: #378ADD !important;
          color: white !important;
          font-weight: 700 !important;
          font-size: 12px !important;
        }
      `}</style>

      <div className={wrapperClass}>
        <div className={mapWrapClass} style={mapWrapStyle}>
          {/* ── Search panel — top-right, fixed width on mobile ── */}
          <div className="absolute top-3 left-3 right-3 sm:left-auto sm:right-3 sm:w-[300px] z-[1000] flex flex-col gap-2">
            {/* Start input */}
            <div className="relative">
              <div className="flex items-center gap-2 bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg shadow-black/10 border border-white/50 px-3">
                <Search className="w-4 h-4 text-gray-400 shrink-0" />
                <input
                  type="text"
                  value={startQuery}
                  onChange={(e) => handleStartInput(e.target.value)}
                  placeholder="এলাকা বা ঠিকানা খুঁজুন..."
                  className="w-full h-11 text-sm outline-none bg-transparent placeholder:text-gray-400 min-w-0"
                />
                <button
                  type="button"
                  onClick={handleLocateMe}
                  aria-label="আমার অবস্থান"
                  className={`shrink-0 p-1.5 rounded-xl transition-colors ${
                    locating
                      ? "text-blue-600 animate-pulse"
                      : "text-gray-400 hover:text-blue-600 hover:bg-blue-50"
                  }`}
                >
                  <Navigation className="w-4 h-4" />
                </button>
              </div>
              {startSuggestions.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-2xl shadow-xl shadow-black/10 border border-gray-100 overflow-hidden z-[1001]">
                  {startSuggestions.map((p, i) => (
                    <div
                      key={p.place_id}
                      onClick={() => handleSelectStart(p)}
                      className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors ${
                        i > 0 ? "border-t border-gray-50" : ""
                      }`}
                    >
                      <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      <span className="text-sm text-gray-700 truncate">
                        {p.display_name}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Dest toggle */}
            {!showDest ? (
              <button
                type="button"
                onClick={() => setShowDest(true)}
                className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-800 transition-colors pl-1 w-fit"
              >
                <ChevronDown className="w-3.5 h-3.5" />
                গন্তব্য যোগ করুন
              </button>
            ) : (
              <div className="relative">
                <div className="flex items-center gap-2 bg-white/95 backdrop-blur-sm rounded-2xl shadow-lg shadow-black/10 border border-white/50 px-3">
                  <div className="w-2 h-2 rounded-full bg-purple-500 shrink-0" />
                  <input
                    type="text"
                    value={destQuery}
                    onChange={(e) => handleDestInput(e.target.value)}
                    placeholder="গন্তব্য..."
                    className="w-full h-11 text-sm outline-none bg-transparent placeholder:text-gray-400 min-w-0"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setShowDest(false);
                      setDestQuery("");
                      setDestPoint(null);
                      setDestSuggestions([]);
                    }}
                    className="shrink-0 p-1.5 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
                    aria-label="গন্তব্য মুছুন"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                {destSuggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-2xl shadow-xl shadow-black/10 border border-gray-100 overflow-hidden z-[1001]">
                    {destSuggestions.map((p, i) => (
                      <div
                        key={p.place_id}
                        onClick={() => handleSelectDest(p)}
                        className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors ${
                          i > 0 ? "border-t border-gray-50" : ""
                        }`}
                      >
                        <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                        <span className="text-sm text-gray-700 truncate">
                          {p.display_name}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/*
            ── BOTTOM CONTROLS: fixed safe layout ──────────────────────────────
            Mobile layout (below sm):
              Row: [SOS]  [Layer toggles]  [Heatmap btn]
            Desktop (sm+):
              SOS: bottom-left
              Layer toggles: bottom-center
              Heatmap: bottom-right (above zoom)
          */}

          {/* Mobile bottom controls row */}
          <div className="sm:hidden absolute bottom-3 left-3 right-3 z-[1000] flex items-center justify-between gap-2">
            {/* SOS */}
            <button
              type="button"
              onClick={handleSOS}
              aria-label="জরুরি সেবা"
              className="flex flex-col items-center justify-center gap-0.5 text-white shrink-0"
              style={{
                width: 52,
                height: 52,
                borderRadius: "50%",
                background: "#E24B4A",
                border: "3px solid white",
                boxShadow: "0 4px 16px rgba(226,75,74,0.45)",
              }}
            >
              <AlertTriangle size={16} />
              <span
                style={{ fontSize: 9, fontWeight: 700, letterSpacing: 0.5 }}
              >
                SOS
              </span>
            </button>

            {/* Layer toggles */}
            <div className="flex items-center gap-1 bg-white/90 backdrop-blur-sm rounded-full shadow-lg shadow-black/10 border border-white/60 px-1.5 py-1 flex-1 justify-center">
              {LAYER_CONFIG.map(({ key, label, emoji, color }) => {
                const active = activeLayers[key as keyof typeof activeLayers];
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleLayer(key)}
                    style={
                      active
                        ? {
                            background: color,
                            color: "white",
                            borderColor: color,
                          }
                        : {}
                    }
                    className={`flex items-center gap-1 px-2 py-1 rounded-full text-[10px] font-medium border transition-all ${
                      active
                        ? "border-transparent shadow-sm"
                        : "border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50"
                    }`}
                  >
                    <span>{emoji}</span>
                    <span className="hidden xs:inline">{label}</span>
                  </button>
                );
              })}
            </div>

            {/* Heatmap toggle */}
            <button
              type="button"
              onClick={() => setShowHeatmap((v) => !v)}
              aria-label="Crime heatmap"
              className={`shrink-0 w-[52px] h-[52px] rounded-xl border shadow-lg shadow-black/10 flex items-center justify-center transition-all backdrop-blur-sm ${
                showHeatmap
                  ? "bg-red-500 border-red-500 text-white shadow-red-200"
                  : "bg-white/90 border-white/60 text-gray-600 hover:text-red-500"
              }`}
            >
              <Flame className="w-4 h-4" />
            </button>
          </div>

          {/* Desktop: SOS (bottom-left) */}
          <button
            type="button"
            onClick={handleSOS}
            aria-label="জরুরি সেবা"
            className="hidden sm:flex flex-col items-center justify-center gap-0.5 absolute bottom-4 left-3 z-[1000] text-white"
            style={{
              width: 56,
              height: 56,
              borderRadius: "50%",
              background: "#E24B4A",
              border: "3px solid white",
              boxShadow: "0 4px 16px rgba(226,75,74,0.45)",
            }}
          >
            <AlertTriangle size={18} />
            <span style={{ fontSize: 9, fontWeight: 700, letterSpacing: 0.5 }}>
              SOS
            </span>
          </button>

          {/* Desktop: Layer toggles (bottom-center) */}
          <div className="hidden sm:flex absolute bottom-4 left-1/2 -translate-x-1/2 z-[1000] items-center gap-1.5 bg-white/90 backdrop-blur-sm rounded-full shadow-lg shadow-black/10 border border-white/60 px-2 py-1.5">
            {LAYER_CONFIG.map(({ key, label, emoji, color }) => {
              const active = activeLayers[key as keyof typeof activeLayers];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleLayer(key)}
                  style={
                    active
                      ? {
                          background: color,
                          color: "white",
                          borderColor: color,
                        }
                      : {}
                  }
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-all ${
                    active
                      ? "border-transparent shadow-sm"
                      : "border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50"
                  }`}
                >
                  <span>{emoji}</span>
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

          {/* Desktop: Heatmap (bottom-right, above zoom controls) */}
          <div className="hidden sm:flex absolute bottom-[60px] right-3 z-[1000]">
            <button
              type="button"
              onClick={() => setShowHeatmap((v) => !v)}
              aria-label="Crime heatmap"
              className={`w-10 h-10 rounded-xl border shadow-lg shadow-black/10 flex items-center justify-center transition-all backdrop-blur-sm ${
                showHeatmap
                  ? "bg-red-500 border-red-500 text-white shadow-red-200"
                  : "bg-white/90 border-white/60 text-gray-600 hover:text-red-500"
              }`}
            >
              <Flame className="w-4 h-4" />
            </button>
          </div>

          {/* ── Map ── */}
          <MapErrorBoundary>
            {L && (
              <MapContainer
                center={DHAKA_CENTER}
                zoom={12}
                scrollWheelZoom
                zoomControl={false}
                style={{ width: "100%", height: "100%" }}
                ref={setMapInstance}
              >
                <TileLayer
                  attribution='&copy; <a href="https://carto.com">CARTO</a> &copy; OpenStreetMap contributors'
                  url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                />
                <ZoomControl position="bottomright" />

                {showHeatmap && <HeatmapLayer reports={reports} L={L} />}
                <POILayer
                  activeLayers={activeLayers}
                  onPOIFetched={handlePOIFetched}
                />

                {/* POI markers */}
                {allPOIMarkers.map((poi) => (
                  <Marker
                    key={`${poi.type}-${poi.id}`}
                    position={[poi.lat, poi.lng]}
                    icon={createPOIIcon(L, poi.type)}
                  >
                    <Popup>
                      <div className="p-3 min-w-[180px]">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xl">
                            {POI_DEFS[poi.type].emoji}
                          </span>
                          <p className="font-semibold text-gray-900 text-sm leading-tight">
                            {poi.name}
                          </p>
                        </div>
                        <p className="text-xs text-gray-500 capitalize pl-8">
                          {poi.type}
                        </p>
                        {poi.phone && (
                          <a
                            href={`tel:${poi.phone}`}
                            className="mt-2 ml-8 inline-flex items-center gap-1 text-xs font-semibold text-white px-3 py-1.5 rounded-lg"
                            style={{ background: POI_DEFS[poi.type].bg }}
                          >
                            📞 কল করুন
                          </a>
                        )}
                      </div>
                    </Popup>
                  </Marker>
                ))}

                {/* Start/dest markers */}
                {startPoint && (
                  <Marker
                    position={[startPoint.lat, startPoint.lng]}
                    icon={createReportIcon(L, "#1D9E75", false)}
                  >
                    <Popup>
                      <div className="p-3 text-sm font-medium text-gray-800">
                        📍 {startPoint.label}
                      </div>
                    </Popup>
                  </Marker>
                )}
                {destPoint && (
                  <Marker
                    position={[destPoint.lat, destPoint.lng]}
                    icon={createReportIcon(L, "#9333ea", false)}
                  >
                    <Popup>
                      <div className="p-3 text-sm font-medium text-gray-800">
                        🏁 {destPoint.label}
                      </div>
                    </Popup>
                  </Marker>
                )}
                {routeCoords.length > 0 && (
                  <Polyline
                    positions={routeCoords}
                    pathOptions={{
                      color: "#378ADD",
                      weight: 5,
                      opacity: 0.85,
                      lineCap: "round",
                      lineJoin: "round",
                    }}
                  />
                )}

                {/* Crime report markers */}
                <MarkerClusterGroup chunkedLoading maxClusterRadius={50}>
                  {reports.map((report) => (
                    <Marker
                      key={report.id}
                      position={[report.latitude, report.longitude]}
                      icon={createReportIcon(
                        L,
                        getMarkerColor(report),
                        report.is_emergency,
                      )}
                      eventHandlers={{ click: () => setSelectedReport(report) }}
                    >
                      <Popup>
                        <div className="min-w-[220px]">
                          <div className="p-4">
                            <div className="flex items-start justify-between gap-2 mb-2">
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${
                                  getStatusBadge(
                                    report.status,
                                    report.is_emergency,
                                  ).color
                                }`}
                              >
                                {
                                  getStatusBadge(
                                    report.status,
                                    report.is_emergency,
                                  ).label
                                }
                              </span>
                            </div>
                            <p className="font-semibold text-gray-900 text-sm leading-snug mb-2">
                              {report.title}
                            </p>
                            {report.address && (
                              <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-2">
                                <MapPin className="w-3 h-3 shrink-0" />
                                {report.address}
                              </div>
                            )}
                            {report.sub_category && (
                              <span className="inline-block px-2 py-0.5 bg-gray-100 rounded-full text-xs text-gray-600 capitalize">
                                {report.sub_category.replace(/_/g, " ")}
                              </span>
                            )}
                          </div>
                        </div>
                      </Popup>
                    </Marker>
                  ))}
                </MarkerClusterGroup>
              </MapContainer>
            )}
          </MapErrorBoundary>

          {/* Mobile bottom sheet */}
          <div className="sm:hidden">
            <BottomSheet
              report={selectedReport}
              onClose={() => setSelectedReport(null)}
            />
          </div>

          {/* SOS Modal */}
          {sosOpen && (
            <SOSModal
              userLat={sosUserLat}
              userLng={sosUserLng}
              result={sosResult}
              loading={sosLoading}
              onClose={() => {
                setSOSOpen(false);
                setSosPoiMarkers([]);
              }}
              onFlyTo={(lat, lng) =>
                mapInstance?.flyTo([lat, lng], 17, { duration: 1.0 })
              }
            />
          )}
        </div>
      </div>
    </>
  );
}
