"use client";

import { useState, useEffect, useCallback } from "react";
import dynamic from "next/dynamic";
import type { Map as LeafletMap, LatLngExpression } from "leaflet";
import "leaflet/dist/leaflet.css";
import "leaflet.markercluster/dist/MarkerCluster.css";
import "leaflet.markercluster/dist/MarkerCluster.Default.css";

import { DHAKA_CENTER, POI_DEFS } from "@/components/map/lib/constants";
import {
  createPOIIcon,
  createReportIcon,
  createSOSSelectedIcon,
} from "@/components/map/ui/LeafletIcons";
import { useSearch } from "@/components/map/hooks/useSearch";
import { useRoute } from "@/components/map/hooks/useRoute";
import { useSOS } from "@/components/map/hooks/useSos";
import { useNearbyAlerts } from "@/components/map/hooks/useNearbyAlerts";
import { MapErrorBoundary } from "@/components/map/MapErrorBoundary";
import { SearchPanel } from "@/components/map/ui/SearchPanel";
import { LayerControls } from "@/components/map/ui/LayersControl";
import { SOSModal } from "@/components/map/SosModal";
import { HeatmapLayer } from "@/components/map/HeatmapLayer";
import { POILayer } from "@/components/map/POILayer";
import { BottomSheet } from "@/components/map/BottomSheet";
import { ReportMarkers } from "@/components/map/ReportMarkers";
import type {
  CGCPReport,
  POI,
  ActiveLayers,
} from "@/components/map/types/types";
import Link from "next/link";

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

export default function CGCPMap({
  fullScreen = false,
}: {
  fullScreen?: boolean;
}) {
  const [L, setL] = useState<typeof import("leaflet") | null>(null);
  const [mapInstance, setMapInstance] = useState<LeafletMap | null>(null);
  const [reports, setReports] = useState<CGCPReport[]>([]);
  const [layerPOIs, setLayerPOIs] = useState<POI[]>([]);
  const [activeLayers, setActiveLayers] = useState<ActiveLayers>({
    hospital: false,
    police: false,
    fire: false,
  });
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [selectedReport, setSelectedReport] = useState<CGCPReport | null>(null);

  const search = useSearch(mapInstance, setReports as (r: unknown[]) => void);
  const sos = useSOS(mapInstance);

  const { routeCoords: searchRoute } = useRoute(
    search.startPoint,
    search.destPoint,
  );
  const { routeCoords: sosRoute } = useRoute(sos.routeStart, sos.routeDest);

  const alertLat = sos.sosState.userLat || search.startPoint?.lat || 0;
  const alertLng = sos.sosState.userLng || search.startPoint?.lng || 0;
  const { alerts, dismissAlert } = useNearbyAlerts(alertLat, alertLng);

  const activeRoute = sos.sosState.selectedPOI ? sosRoute : searchRoute;
  const activePOIMarkers =
    sos.sosState.poiMarkers.length > 0 ? sos.sosState.poiMarkers : layerPOIs;

  useEffect(() => {
    import("leaflet").then(setL).catch(console.error);
  }, []);

  useEffect(() => {
    if (!mapInstance) return;
    const id = setTimeout(() => mapInstance.invalidateSize(), 100);
    return () => clearTimeout(id);
  }, [mapInstance]);

  useEffect(() => {
    if (
      !mapInstance ||
      !L ||
      searchRoute.length === 0 ||
      sos.sosState.selectedPOI
    )
      return;
    mapInstance.fitBounds(L.latLngBounds(searchRoute as LatLngExpression[]), {
      padding: [40, 40],
    });
  }, [searchRoute, mapInstance, L, sos.sosState.selectedPOI]);

  useEffect(() => {
    if (!mapInstance || !L || sosRoute.length === 0) return;
    mapInstance.fitBounds(L.latLngBounds(sosRoute as LatLngExpression[]), {
      padding: [40, 40],
    });
  }, [sosRoute, mapInstance, L]);

  const toggleLayer = (key: string) =>
    setActiveLayers((p) => ({ ...p, [key]: !p[key as keyof ActiveLayers] }));
  const handlePOIFetched = useCallback(
    (fetched: POI[]) => setLayerPOIs(fetched),
    [],
  );

  const wrapperClass = fullScreen
    ? "w-full h-full"
    : "w-full px-0 sm:px-6 lg:px-8 max-w-6xl mx-auto";
  const mapWrapClass = fullScreen
    ? "relative w-full overflow-hidden"
    : "relative w-full h-[85dvh] sm:h-[400px] md:h-[560px] overflow-hidden border-0 sm:border sm:border-gray-200 rounded-none sm:rounded-2xl";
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
        @keyframes cgcp-slide-down {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .cgcp-alert { animation: cgcp-slide-down 0.25s ease-out; }
        .leaflet-popup-content-wrapper { padding:0!important; border-radius:14px!important; box-shadow:0 8px 30px rgba(0,0,0,0.12)!important; overflow:hidden; }
        .leaflet-popup-content { margin:0!important; }
        .leaflet-popup-tip-container { display:none; }
        .marker-cluster { background:white!important; border:2px solid #378ADD!important; box-shadow:0 2px 8px rgba(55,138,221,0.3)!important; }
        .marker-cluster div { background:#378ADD!important; color:white!important; font-weight:700!important; font-size:12px!important; }
      `}</style>

      <div className={wrapperClass}>
        <div className={mapWrapClass} style={mapWrapStyle}>
          <SearchPanel
            startQuery={search.startQuery}
            destQuery={search.destQuery}
            startSuggestions={search.startSuggestions}
            destSuggestions={search.destSuggestions}
            showDest={search.showDest}
            locating={search.locating}
            onStartInput={search.handleStartInput}
            onDestInput={search.handleDestInput}
            onSelectStart={search.handleSelectStart}
            onSelectDest={search.handleSelectDest}
            onLocate={search.handleLocateMe}
            onShowDest={() => search.setShowDest(true)}
            onClearDest={search.clearDest}
          />

          <LayerControls
            activeLayers={activeLayers}
            showHeatmap={showHeatmap}
            onToggleLayer={toggleLayer}
            onToggleHeatmap={() => setShowHeatmap((v) => !v)}
            onSOS={sos.trigger}
          />

          {/* Community Alerts */}
          {alerts.length > 0 && (
            <div className="absolute top-20 left-1/2 -translate-x-1/2 z-[2000] flex flex-col gap-2 w-[90%] max-w-sm pointer-events-none">
              {alerts.map((alert) => (
                <div
                  key={alert.id}
                  className="cgcp-alert bg-white border-l-4 rounded-xl shadow-lg px-4 py-3 flex items-start gap-3 pointer-events-auto"
                  style={{
                    borderColor: alert.is_emergency ? "#E24B4A" : "#f97316",
                  }}
                >
                  <span className="text-xl shrink-0">
                    {alert.is_emergency ? "🚨" : "⚠️"}
                  </span>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-gray-900 truncate">
                      {alert.title}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      ৫০০মি. এর মধ্যে নতুন রিপোর্ট
                    </p>
                  </div>
                  <button
                    onClick={() => dismissAlert(alert.id)}
                    className="text-gray-400 hover:text-gray-600 shrink-0 text-xl leading-none mt-0.5"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}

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

                {activePOIMarkers.map((poi) => (
                  <Marker
                    key={`${poi.type}-${poi.id}`}
                    position={[poi.lat, poi.lng]}
                    icon={
                      sos.sosState.selectedPOI?.id === poi.id
                        ? createSOSSelectedIcon(L, poi.type)
                        : createPOIIcon(L, poi.type)
                    }
                  >
                    <Popup>
                      <div className="p-3 min-w-[180px]">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xl">
                            {POI_DEFS[poi.type].emoji}
                          </span>
                          <p className="font-semibold text-gray-900 text-sm">
                            {poi.name}
                          </p>
                        </div>
                        <p className="text-xs text-gray-500 capitalize pl-8">
                          {poi.type}
                        </p>
                        {poi.phone && (
                          <Link
                            href={`tel:${poi.phone}`}
                            className="mt-2 ml-8 inline-flex items-center gap-1 text-xs font-semibold text-white px-3 py-1.5 rounded-lg"
                            style={{ background: POI_DEFS[poi.type].bg }}
                          >
                            📞 কল করুন
                          </Link>
                        )}
                      </div>
                    </Popup>
                  </Marker>
                ))}

                {search.startPoint && (
                  <Marker
                    position={[search.startPoint.lat, search.startPoint.lng]}
                    icon={createReportIcon(L, "#1D9E75", false)}
                  >
                    <Popup>
                      <div className="p-3 text-sm font-medium text-gray-800">
                        📍 {search.startPoint.label}
                      </div>
                    </Popup>
                  </Marker>
                )}
                {search.destPoint && (
                  <Marker
                    position={[search.destPoint.lat, search.destPoint.lng]}
                    icon={createReportIcon(L, "#9333ea", false)}
                  >
                    <Popup>
                      <div className="p-3 text-sm font-medium text-gray-800">
                        🏁 {search.destPoint.label}
                      </div>
                    </Popup>
                  </Marker>
                )}
                {sos.sosState.userLat !== 0 && sos.sosState.open && (
                  <Marker
                    position={[sos.sosState.userLat, sos.sosState.userLng]}
                    icon={createReportIcon(L, "#E24B4A", true)}
                  >
                    <Popup>
                      <div className="p-3 text-sm font-medium text-gray-800">
                        📍 আপনার অবস্থান
                      </div>
                    </Popup>
                  </Marker>
                )}

                {activeRoute.length > 0 && (
                  <Polyline
                    positions={activeRoute as LatLngExpression[]}
                    pathOptions={{
                      color: sos.sosState.selectedPOI ? "#E24B4A" : "#378ADD",
                      weight: 5,
                      opacity: 0.85,
                      lineCap: "round",
                      lineJoin: "round",
                    }}
                  />
                )}

                <ReportMarkers
                  reports={reports}
                  L={L}
                  onSelect={setSelectedReport}
                />
              </MapContainer>
            )}
          </MapErrorBoundary>

          {!sos.sosState.open && (
            <div className="sm:hidden">
              <BottomSheet
                report={selectedReport}
                onClose={() => setSelectedReport(null)}
              />
            </div>
          )}

          {sos.sosState.open && (
            <SOSModal
              userLat={sos.sosState.userLat}
              userLng={sos.sosState.userLng}
              result={sos.sosState.result}
              loading={sos.sosState.loading}
              selectedPOI={sos.sosState.selectedPOI}
              onClose={sos.close}
              onSelectPOI={sos.selectPOI}
            />
          )}
        </div>
      </div>
    </>
  );
}
