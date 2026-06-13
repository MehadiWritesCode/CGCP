"use client";

import { useState, useRef, useCallback, useEffect } from "react";
import dynamic from "next/dynamic";
import type { Map as LeafletMap, LatLngExpression } from "leaflet";
import "leaflet/dist/leaflet.css";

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

const DHAKA_CENTER = [23.8103, 90.4125];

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
};

type Point = { lat: number; lng: number; label: string };

function getMarkerColor(report: CGCPReport) {
  if (report.is_emergency) return "#E24B4A";
  if (report.status === "resolved" || report.status === "closed")
    return "#1D9E75";
  return "#378ADD";
}

export default function CGCPMap() {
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
  const [L, setL] = useState<typeof import("leaflet") | null>(null);
  const [showLegend, setShowLegend] = useState(false);
  const [mapInstance, setMapInstance] = useState<LeafletMap | null>(null);

  const startDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  const destDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    import("leaflet").then((mod) => setL(mod));
  }, []);

  useEffect(() => {
    if (mapInstance) {
      setTimeout(() => mapInstance.invalidateSize(), 100);
    }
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
      console.error("Error fetching nearby reports:", err);
    }
  }, []);

  useEffect(() => {
    if (mapInstance && startPoint && !destPoint) {
      mapInstance.flyTo([startPoint.lat, startPoint.lng], 15, {
        duration: 1.2,
      });
    }
  }, [startPoint, destPoint, mapInstance]);

  useEffect(() => {
    if (!startPoint || !destPoint) {
      setRouteCoords([]);
      return;
    }

    const fetchRoute = async () => {
      try {
        const url = `https://router.project-osrm.org/route/v1/driving/${startPoint.lng},${startPoint.lat};${destPoint.lng},${destPoint.lat}?overview=full&geometries=geojson`;
        const res = await fetch(url);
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
          if (mapInstance && L) {
            const bounds = L.latLngBounds(latlngs);
            mapInstance.fitBounds(bounds, { padding: [40, 40] });
          }
        }
      } catch (err) {
        console.error("Routing error:", err);
      }
    };

    fetchRoute();
  }, [startPoint, destPoint, mapInstance, L]);

  const createIcon = (color: string) => {
    if (!L) return undefined;
    return new L.DivIcon({
      className: "custom-marker",
      html: `<div style="background:${color};width:16px;height:16px;border-radius:50%;border:2px solid white;box-shadow:0 1px 4px rgba(0,0,0,0.4);"></div>`,
      iconSize: [16, 16],
      iconAnchor: [8, 8],
    });
  };

  const searchPlaces = async (value: string): Promise<NominatimResult[]> => {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(value)}&countrycodes=bd&limit=5`,
    );
    return res.json();
  };

  const handleStartInput = (value: string) => {
    setStartQuery(value);
    if (startDebounce.current) clearTimeout(startDebounce.current);
    if (value.trim().length < 3) {
      setStartSuggestions([]);
      return;
    }
    startDebounce.current = setTimeout(async () => {
      try {
        setStartSuggestions(await searchPlaces(value));
      } catch (err) {
        console.error("Geocoding error:", err);
      }
    }, 400);
  };

  const handleDestInput = (value: string) => {
    setDestQuery(value);
    if (destDebounce.current) clearTimeout(destDebounce.current);
    if (value.trim().length < 3) {
      setDestSuggestions([]);
      return;
    }
    destDebounce.current = setTimeout(async () => {
      try {
        setDestSuggestions(await searchPlaces(value));
      } catch (err) {
        console.error("Geocoding error:", err);
      }
    }, 400);
  };

  const handleSelectStart = (place: NominatimResult) => {
    const lat = parseFloat(place.lat);
    const lng = parseFloat(place.lon);
    setStartPoint({ lat, lng, label: place.display_name });
    setStartQuery(place.display_name);
    setStartSuggestions([]);
    fetchNearbyReports(lat, lng);
  };

  const handleSelectDest = (place: NominatimResult) => {
    const lat = parseFloat(place.lat);
    const lng = parseFloat(place.lon);
    setDestPoint({ lat, lng, label: place.display_name });
    setDestQuery(place.display_name);
    setDestSuggestions([]);
  };

  const useCurrentLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setStartPoint({ lat, lng, label: "Your current location" });
        setStartQuery("Your current location");
        setStartSuggestions([]);
        fetchNearbyReports(lat, lng);
      },
      (err) => console.error("Geolocation error:", err),
    );
  };

  return (
    <div className="w-full px-0 sm:px-6 lg:px-8 max-w-6xl mx-auto">
      <div className="relative w-full h-[70vh] sm:h-[400px] md:h-[560px] overflow-hidden border-0 sm:border sm:border-gray-200 rounded-none sm:rounded-lg">
        <div className="absolute top-2 left-2 right-2 sm:left-auto sm:max-w-[280px] z-[1000] space-y-1.5">
          <div className="relative">
            <div className="flex items-center gap-1 bg-white rounded-full sm:rounded-md border border-gray-200 shadow-md pr-1">
              <input
                type="text"
                value={startQuery}
                onChange={(e) => handleStartInput(e.target.value)}
                placeholder="Start location..."
                className="w-full h-10 sm:h-9 px-4 sm:px-3 rounded-full sm:rounded-md text-sm outline-none focus:ring-2 focus:ring-blue-200 min-w-0"
              />
              <button
                type="button"
                onClick={useCurrentLocation}
                title="Use current location"
                className="flex-shrink-0 text-[11px] sm:text-xs text-blue-600 font-medium px-2 whitespace-nowrap"
              >
                My location
              </button>
            </div>
            {startSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-md shadow-lg overflow-hidden z-[1001]">
                {startSuggestions.map((place) => (
                  <div
                    key={place.place_id}
                    onClick={() => handleSelectStart(place)}
                    className="px-3 py-2 text-sm border-b border-gray-100 last:border-b-0 cursor-pointer hover:bg-gray-50"
                  >
                    {place.display_name}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="relative">
            <input
              type="text"
              value={destQuery}
              onChange={(e) => handleDestInput(e.target.value)}
              placeholder="Destination location..."
              className="w-full h-10 sm:h-9 px-4 sm:px-3 rounded-full sm:rounded-md border border-gray-200 bg-white text-sm shadow-md outline-none focus:ring-2 focus:ring-blue-200"
            />
            {destSuggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-md shadow-lg overflow-hidden z-[1001]">
                {destSuggestions.map((place) => (
                  <div
                    key={place.place_id}
                    onClick={() => handleSelectDest(place)}
                    className="px-3 py-2 text-sm border-b border-gray-100 last:border-b-0 cursor-pointer hover:bg-gray-50"
                  >
                    {place.display_name}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {showLegend ? (
          <div className="absolute bottom-2 left-2 z-[1000] bg-white rounded-md border border-gray-200 shadow-md px-2 py-1.5 text-[10px] sm:text-xs space-y-1">
            <button
              type="button"
              onClick={() => setShowLegend(false)}
              className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-white border border-gray-200 shadow-md flex items-center justify-center text-[10px]"
              aria-label="Close legend"
            >
              &times;
            </button>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#E24B4A] inline-block" />
              <span className="text-gray-500">Emergency</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#378ADD] inline-block" />
              <span className="text-gray-500">Active report</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#1D9E75] inline-block" />
              <span className="text-gray-500">Resolved</span>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setShowLegend(true)}
            className="absolute bottom-2 left-2 z-[1000] bg-white rounded-full border border-gray-200 shadow-md w-8 h-8 flex items-center justify-center text-sm"
            aria-label="Show legend"
          >
            i
          </button>
        )}

        {L && (
          <MapContainer
            center={DHAKA_CENTER as [number, number]}
            zoom={12}
            scrollWheelZoom={true}
            zoomControl={false}
            style={{ width: "100%", height: "100%" }}
            ref={setMapInstance}
          >
            <TileLayer
              attribution="&copy; OpenStreetMap contributors"
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            <ZoomControl position="bottomright" />

            {startPoint && (
              <Marker
                position={[startPoint.lat, startPoint.lng]}
                icon={createIcon("#1D9E75")}
              >
                <Popup>Start: {startPoint.label}</Popup>
              </Marker>
            )}

            {destPoint && (
              <Marker
                position={[destPoint.lat, destPoint.lng]}
                icon={createIcon("#9333ea")}
              >
                <Popup>Destination: {destPoint.label}</Popup>
              </Marker>
            )}

            {routeCoords.length > 0 && (
              <Polyline
                positions={routeCoords}
                pathOptions={{ color: "#378ADD", weight: 5, opacity: 0.8 }}
              />
            )}

            {reports.map((report) => (
              <Marker
                key={report.id}
                position={[report.latitude, report.longitude]}
                icon={createIcon(getMarkerColor(report))}
              >
                <Popup>
                  <div className="min-w-[180px]">
                    <p className="font-medium">{report.title}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {report.sub_category} &middot; {report.status}
                    </p>
                    {report.is_emergency && (
                      <p className="text-xs font-medium text-red-600 mt-1">
                        Emergency
                      </p>
                    )}
                    {report.address && (
                      <p className="text-xs text-gray-500 mt-1">
                        {report.address}
                      </p>
                    )}
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        )}
      </div>
    </div>
  );
}
