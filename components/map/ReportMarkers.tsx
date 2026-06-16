"use client";

import dynamic from "next/dynamic";
import { getMarkerColor, getStatusBadge } from "./lib/utils";
import { createReportIcon } from "./ui/LeafletIcons";
import type { CGCPReport } from "./types/types";

const Marker = dynamic(() => import("react-leaflet").then((m) => m.Marker), {
  ssr: false,
});
const Popup = dynamic(() => import("react-leaflet").then((m) => m.Popup), {
  ssr: false,
});
const MarkerClusterGroup = dynamic(() => import("react-leaflet-cluster"), {
  ssr: false,
});

type Props = {
  reports: CGCPReport[];
  L: typeof import("leaflet");
  onSelect: (report: CGCPReport) => void;
};

export function ReportMarkers({ reports, L, onSelect }: Props) {
  return (
    <MarkerClusterGroup chunkedLoading maxClusterRadius={50}>
      {reports.map((report) => {
        const badge = getStatusBadge(report.status, report.is_emergency);
        return (
          <Marker
            key={report.id}
            position={[report.latitude, report.longitude]}
            icon={createReportIcon(
              L,
              getMarkerColor(report),
              report.is_emergency,
            )}
            eventHandlers={{ click: () => onSelect(report) }}
          >
            <Popup>
              <div className="min-w-[220px] p-4">
                <div className="mb-2">
                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium ${badge.color}`}
                  >
                    {badge.label}
                  </span>
                </div>
                <p className="font-semibold text-gray-900 text-sm leading-snug mb-2">
                  {report.title}
                </p>
                {report.address && (
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-2">
                    📍 {report.address}
                  </div>
                )}
                {report.sub_category && (
                  <span className="inline-block px-2 py-0.5 bg-gray-100 rounded-full text-xs text-gray-600 capitalize">
                    {report.sub_category.replace(/_/g, " ")}
                  </span>
                )}
              </div>
            </Popup>
          </Marker>
        );
      })}
    </MarkerClusterGroup>
  );
}
