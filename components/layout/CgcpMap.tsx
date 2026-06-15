"use client";

import { useState, useRef, useCallback, useEffect } from "react";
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
} from "lucide-react";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";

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

const DHAKA_CENTER = [23.8103, 90.4125];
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
];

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
};
type Point = { lat: number; lng: number; label: string };

function getMarkerColor(report: CGCPReport) {
  if (report.is_emergency) return "#E24B4A";
  if (report.status === "resolved" || report.status === "closed")
    return "#1D9E75";
  return "#378ADD";
}

function getStatusBadge(status: string, isEmergency: boolean) {
  if (isEmergency) return { label: "জরুরি", color: "bg-red-100 text-red-700" };
  if (status === "resolved")
    return { label: "সমাধান", color: "bg-green-100 text-green-700" };
  if (status === "in_progress")
    return { label: "প্রক্রিয়াধীন", color: "bg-blue-100 text-blue-700" };
  if (status === "assigned")
    return { label: "নির্ধারিত", color: "bg-purple-100 text-purple-700" };
  return { label: "অপেক্ষমান", color: "bg-gray-100 text-gray-600" };
}

const POI_DEFS = {
  hospital: { bg: "#E24B4A", emoji: "🏥" },
  police: { bg: "#1a3c8f", emoji: "🚔" },
  fire: { bg: "#f97316", emoji: "🚒" },
};

function createPOIIcon(
  L: typeof import("leaflet"),
  type: "hospital" | "police" | "fire",
) {
  const { bg, emoji } = POI_DEFS[type];
  return new L.DivIcon({
    className: "",
    html: `<div style="
      background:${bg};width:38px;height:38px;border-radius:50%;
      border:3px solid white;box-shadow:0 4px 12px rgba(0,0,0,0.25);
      display:flex;align-items:center;justify-content:center;font-size:18px;
    ">${emoji}</div>`,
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
    ? `<div style="position:absolute;width:${size + 10}px;height:${size + 10}px;border-radius:50%;
       background:${color}22;animation:cgcp-pulse 1.5s infinite;top:50%;left:50%;transform:translate(-50%,-50%)"></div>`
    : "";
  return new L.DivIcon({
    className: "",
    html: `<div style="position:relative;width:${size}px;height:${size}px;">
      ${pulse}
      <div style="position:relative;background:${color};width:${size}px;height:${size}px;
      border-radius:50%;border:2.5px solid white;box-shadow:0 2px 8px ${color}66;z-index:1;"></div>
    </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
  });
}

// ── Heatmap layer ─────────────────────────────────────────────────────────────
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
    let heatLayer: unknown;
    import("leaflet.heat").then(() => {
      const points = reports
        .filter(
          (r) => r.sub_category && CRIME_CATEGORIES.includes(r.sub_category),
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
      heatLayer = L.heatLayer(points, {
        radius: 28,
        blur: 22,
        maxZoom: 17,
        gradient: { 0.2: "#60a5fa", 0.5: "#f97316", 0.8: "#ef4444" },
      }).addTo(map);
    });
    return () => {
      if (heatLayer)
        map.removeLayer(heatLayer as Parameters<typeof map.removeLayer>[0]);
    };
  }, [map, L, reports]);
  return null;
}

// ── POI fetcher — FIX: lower zoom threshold + immediate fetch on mount ────────
function POILayer({
  activeLayers,
  onPOIFetched,
}: {
  activeLayers: Record<string, boolean>;
  onPOIFetched: (p: POI[]) => void;
}) {
  const map = useMap();
  const fetchingRef = useRef(false);
  const poiDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchPOIs = useCallback(async () => {
    if (!map || fetchingRef.current) return;

    // FIX: lowered threshold from 12 → 10 so POIs load earlier
    if (map.getZoom() < 10) {
      onPOIFetched([]);
      return;
    }

    if (poiDebounce.current) clearTimeout(poiDebounce.current);
    poiDebounce.current = setTimeout(async () => {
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
        const res = await fetch(
          `https://overpass-api.de/api/interpreter?data=${encodeURIComponent(query)}`,
        );
        const text = await res.text();
        if (!text.trim().startsWith("{")) return;
        const data = JSON.parse(text);
        const pois: POI[] = (
          data.elements as Array<{
            id: number;
            lat?: number;
            lon?: number;
            center?: { lat: number; lon: number };
            tags?: { name?: string; amenity?: string };
          }>
        )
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
          .filter((p) => p.lat && p.lng);
        onPOIFetched(pois);
      } catch {
      } finally {
        fetchingRef.current = false;
      }
    }, 600); // FIX: reduced debounce 800 → 600ms
  }, [map, activeLayers, onPOIFetched]);

  // FIX: also trigger on map load (idle event) so icons appear without panning
  useMapEvents({ moveend: fetchPOIs, zoomend: fetchPOIs });

  useEffect(() => {
    fetchPOIs();
  }, [activeLayers, fetchPOIs]);

  // FIX: trigger once when map is ready
  useEffect(() => {
    if (!map) return;
    const onLoad = () => fetchPOIs();
    map.once("load", onLoad);
    // also fire immediately in case map already loaded
    if (map.getZoom()) fetchPOIs();
  }, [map, fetchPOIs]);

  return null;
}

const LAYER_CONFIG = [
  { key: "hospital", label: "হাসপাতাল", emoji: "🏥", color: "#E24B4A" },
  { key: "police", label: "থানা", emoji: "🚔", color: "#1a3c8f" },
  { key: "fire", label: "ফায়ার", emoji: "🚒", color: "#f97316" },
];

// ── Bottom sheet ──────────────────────────────────────────────────────────────
function BottomSheet({
  report,
  onClose,
}: {
  report: CGCPReport | null;
  onClose: () => void;
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (report) setTimeout(() => setOpen(true), 10);
    else setOpen(false);
  }, [report]);

  if (!report) return null;
  const badge = getStatusBadge(report.status, report.is_emergency);

  return (
    <div
      className={`absolute bottom-0 left-0 right-0 z-[2000] transition-transform duration-300 ease-out ${open ? "translate-y-0" : "translate-y-full"}`}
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

// ── Main component ────────────────────────────────────────────────────────────
export default function CGCPMap({
  fullScreen = false,
}: {
  fullScreen?: boolean;
}) {
  const [startQuery, setStartQuery] = useState("");
  const [destQuery, setDestQuery] = useState("");
  const [startSuggestions, setStartSuggestions] = useState<NominatimResult[]>(
    [],
  );
  const [destSuggestions, setDestSuggestions] = useState<NominatimResult[]>([]);
  const [startPoint, setStartPoint] = useState<Point | null>(null);
  const [destPoint, setDestPoint] = useState<Point | null>(null);
  const [routeCoords, setRouteCoords] = useState<LatLngExpression[]>([]);
  const [reports, setReports] = useState<CGCPReport[]>([]);
  const [pois, setPOIs] = useState<POI[]>([]);
  const [L, setL] = useState<typeof import("leaflet") | null>(null);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [locating, setLocating] = useState(false);
  const [mapInstance, setMapInstance] = useState<LeafletMap | null>(null);
  const [activeLayers, setActiveLayers] = useState({
    hospital: true,
    police: true,
    fire: true,
  });
  const [selectedReport, setSelectedReport] = useState<CGCPReport | null>(null);
  const [showDest, setShowDest] = useState(false);

  const startDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  const destDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    import("leaflet").then((mod) => setL(mod));
  }, []);
  useEffect(() => {
    if (mapInstance) setTimeout(() => mapInstance.invalidateSize(), 100);
  }, [mapInstance]);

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
      if (error) throw error;
      setReports((data as CGCPReport[]) || []);
    } catch (err) {
      console.error(err);
    }
  }, []);

  useEffect(() => {
    if (mapInstance && startPoint && !destPoint)
      mapInstance.flyTo([startPoint.lat, startPoint.lng], 15, {
        duration: 1.2,
      });
  }, [startPoint, destPoint, mapInstance]);

  useEffect(() => {
    if (!startPoint || !destPoint) {
      setRouteCoords([]);
      return;
    }
    (async () => {
      try {
        const res = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${startPoint.lng},${startPoint.lat};${destPoint.lng},${destPoint.lat}?overview=full&geometries=geojson`,
        );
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
      } catch {}
    })();
  }, [startPoint, destPoint, mapInstance, L]);

  const searchPlaces = async (v: string): Promise<NominatimResult[]> => {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(v)}&countrycodes=bd&limit=5`,
    );
    return res.json();
  };

  const handleStartInput = (v: string) => {
    setStartQuery(v);
    if (startDebounce.current) clearTimeout(startDebounce.current);
    if (v.trim().length < 3) {
      setStartSuggestions([]);
      return;
    }
    startDebounce.current = setTimeout(async () => {
      try {
        setStartSuggestions(await searchPlaces(v));
      } catch {}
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
      try {
        setDestSuggestions(await searchPlaces(v));
      } catch {}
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
      () => setLocating(false),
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

  // FIX: search panel safe area — 12px on each side, no overflow on small screens
  const searchPanelClass =
    "absolute top-3 left-3 right-3 sm:left-auto sm:right-3 sm:w-[300px] z-[1000] space-y-2";

  // FIX: layer toggles moved up to avoid overlap with zoom controls and bottom sheet
  // bottom-[72px] on mobile (above zoom), bottom-4 on sm+
  const layerToggleClass =
    "absolute bottom-[72px] sm:bottom-4 left-1/2 -translate-x-1/2 z-[1000]";

  // FIX: heatmap button repositioned to avoid overlap with layer toggles
  const rightControlsClass =
    "absolute bottom-[120px] sm:bottom-[60px] right-3 z-[1000] flex flex-col gap-2";

  return (
    <>
      <style>{`
        @keyframes cgcp-pulse {
          0%,100%{opacity:0.6;transform:translate(-50%,-50%) scale(1)}
          50%{opacity:0;transform:translate(-50%,-50%) scale(2)}
        }
        .leaflet-popup-content-wrapper{padding:0!important;border-radius:14px!important;box-shadow:0 8px 30px rgba(0,0,0,0.12)!important;overflow:hidden;}
        .leaflet-popup-content{margin:0!important;}
        .leaflet-popup-tip-container{display:none;}
        .marker-cluster{background:white!important;border:2px solid #378ADD!important;box-shadow:0 2px 8px rgba(55,138,221,0.3)!important;}
        .marker-cluster div{background:#378ADD!important;color:white!important;font-weight:700!important;font-size:12px!important;}
      `}</style>

      <div
        className={
          fullScreen
            ? "w-full h-full"
            : "w-full px-0 sm:px-6 lg:px-8 max-w-6xl mx-auto"
        }
      >
        {/* FIX: sticky topbar in fullScreen mode */}
        {fullScreen && (
          <div className="sticky top-0 z-[3000] bg-white border-b border-gray-100 px-4 h-12 flex items-center">
            <span className="font-semibold text-sm text-gray-800">
              CGCP ম্যাপ
            </span>
          </div>
        )}

        <div
          className={
            fullScreen
              ? "relative w-full overflow-hidden"
              : "relative w-full h-[85vh] sm:h-[400px] md:h-[560px] overflow-hidden border-0 sm:border sm:border-gray-200 rounded-none sm:rounded-2xl"
          }
          style={fullScreen ? { height: "calc(100dvh - 48px)" } : undefined}
        >
          {/* ── Search panel ── */}
          <div className={searchPanelClass}>
            {/* Start */}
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
                  className={`shrink-0 p-1.5 rounded-xl transition-colors ${locating ? "text-blue-600 animate-pulse" : "text-gray-400 hover:text-blue-600 hover:bg-blue-50"}`}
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
                      className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors ${i > 0 ? "border-t border-gray-50" : ""}`}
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

            {/* Destination toggle */}
            {!showDest ? (
              <button
                type="button"
                onClick={() => setShowDest(true)}
                className="flex items-center gap-2 text-xs text-gray-500 hover:text-gray-800 transition-colors pl-1"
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
                        className={`flex items-center gap-3 px-4 py-3 cursor-pointer hover:bg-gray-50 transition-colors ${i > 0 ? "border-t border-gray-50" : ""}`}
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

          {/* ── Layer toggles — FIX: repositioned to avoid overlap ── */}
          <div className={layerToggleClass}>
            <div className="flex items-center gap-1.5 bg-white/90 backdrop-blur-sm rounded-full shadow-lg shadow-black/10 border border-white/60 px-2 py-1.5">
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
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium border transition-all ${active ? "border-transparent shadow-sm" : "border-gray-200 text-gray-500 hover:border-gray-300 hover:bg-gray-50"}`}
                  >
                    <span>{emoji}</span>
                    {/* FIX: always show label, not just sm+ */}
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ── Right controls — FIX: repositioned ── */}
          <div className={rightControlsClass}>
            <button
              type="button"
              onClick={() => setShowHeatmap((v) => !v)}
              title="Crime heatmap"
              className={`w-10 h-10 rounded-xl border shadow-lg shadow-black/10 flex items-center justify-center transition-all backdrop-blur-sm ${showHeatmap ? "bg-red-500 border-red-500 text-white shadow-red-200" : "bg-white/90 border-white/60 text-gray-600 hover:text-red-500"}`}
            >
              <Flame className="w-4 h-4" />
            </button>
          </div>

          {/* ── Map ── */}
          {L && (
            <MapContainer
              center={DHAKA_CENTER as [number, number]}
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

              {pois.map((poi) => (
                <Marker
                  key={`${poi.type}-${poi.id}`}
                  position={[poi.lat, poi.lng]}
                  icon={createPOIIcon(L, poi.type)}
                >
                  <Popup>
                    <div className="p-3 min-w-[160px]">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xl">
                          {POI_DEFS[poi.type].emoji}
                        </span>
                        <p className="font-semibold text-gray-900 text-sm leading-tight">
                          {poi.name}
                        </p>
                      </div>
                      <p className="text-xs text-gray-500 capitalize pl-8">
                        {poi.type.replace("_", " ")}
                      </p>
                    </div>
                  </Popup>
                </Marker>
              ))}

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
                              className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${getStatusBadge(report.status, report.is_emergency).color}`}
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

          {/* Mobile bottom sheet */}
          <div className="sm:hidden">
            <BottomSheet
              report={selectedReport}
              onClose={() => setSelectedReport(null)}
            />
          </div>
        </div>
      </div>
    </>
  );
}
