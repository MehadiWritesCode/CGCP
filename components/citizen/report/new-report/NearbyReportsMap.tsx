"use client";

/*
 * CGCP - Citizen-Government Connect Platform
 * Copyright (C) 2026 Md. Mehadi Hasan
 *
 * SPDX-License-Identifier: AGPL-3.0-only
 *
 * Licensed under the GNU AGPL-3.0-only, with additional terms under
 * Section 7 of the AGPL-3.0. See LICENSE and NOTICE for details.
 *
 * Original Author: Md. Mehadi Hasan
 */

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { MapPin, ExternalLink } from "lucide-react";
import { getNearbyReports } from "@/app/(citizen)/report/new/actions/duplicate";
import type L from "leaflet";

interface NearbyReport {
  id: string;
  title: string;
  description: string;
  category: string | null;
  status: string;
  createdAt: string;
  latitude: number;
  longitude: number;
  distanceKm: number;
}

// react-leaflet touches `window` at import time, so it must be loaded
// client-side only — ssr: false prevents a Next.js build-time crash.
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
const Circle = dynamic(() => import("react-leaflet").then((m) => m.Circle), {
  ssr: false,
});

interface NearbyReportsMapProps {
  latitude: number;
  longitude: number;
}

export function NearbyReportsMap({
  latitude,
  longitude,
}: NearbyReportsMapProps) {
  const [reports, setReports] = useState<NearbyReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [icons, setIcons] = useState<{
    userIcon: L.Icon | L.DivIcon;
    reportIcon: L.Icon | L.DivIcon;
  } | null>(null);

  // Leaflet's default marker icon URLs break under Next.js bundling,
  // so build simple DivIcons client-side instead of importing images.
  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((L) => {
      if (cancelled) return;
      setIcons({
        userIcon: L.divIcon({
          className: "",
          html: '<div style="width:16px;height:16px;border-radius:50%;background:#16a34a;border:2px solid white;box-shadow:0 0 0 2px #16a34a55"></div>',
          iconSize: [16, 16],
          iconAnchor: [8, 8],
        }),
        reportIcon: L.divIcon({
          className: "",
          html: '<div style="width:14px;height:14px;border-radius:50%;background:#dc2626;border:2px solid white;box-shadow:0 1px 3px rgba(0,0,0,0.4)"></div>',
          iconSize: [14, 14],
          iconAnchor: [7, 7],
        }),
      });
    });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getNearbyReports({ latitude, longitude, radiusKm: 0.5 })
      .then((data) => {
        if (!cancelled) setReports(data as NearbyReport[]);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [latitude, longitude]);

  // Wait for the leaflet icons to load client-side before rendering the
  // map — showing nothing briefly is better than a map with broken pins.
  if (!icons) {
    return (
      <div className="h-48 rounded-xl border border-gray-200 bg-gray-50 flex items-center justify-center">
        <p className="text-xs text-gray-400">মানচিত্র লোড হচ্ছে...</p>
      </div>
    );
  }

  const hasNearby = reports.length > 0;

  return (
    <div className="rounded-xl border border-gray-200 bg-white overflow-hidden">
      <div className="px-3 pt-3 pb-2 flex items-start gap-2">
        <MapPin
          className={`w-4 h-4 shrink-0 mt-0.5 ${hasNearby ? "text-amber-600" : "text-green-600"}`}
        />
        <div>
          <p
            className={`text-xs font-semibold ${hasNearby ? "text-amber-800" : "text-gray-700"}`}
          >
            {loading
              ? "কাছাকাছি রিপোর্ট খোঁজা হচ্ছে..."
              : hasNearby
                ? `আপনার এলাকায় ${reports.length}টি সাম্প্রতিক রিপোর্ট আছে`
                : "আপনার অবস্থান"}
          </p>
          {!loading && (
            <p
              className={`text-[11px] mt-0.5 ${hasNearby ? "text-amber-700" : "text-gray-400"}`}
            >
              {hasNearby
                ? "জমা দেওয়ার আগে দেখে নিন — একই সমস্যা হলে upvote করুন, নতুন রিপোর্ট নয়"
                : "কাছাকাছি কোনো সাম্প্রতিক রিপোর্ট পাওয়া যায়নি"}
            </p>
          )}
        </div>
      </div>

      <div className="h-56 w-full">
        <MapContainer
          center={[latitude, longitude]}
          zoom={15}
          style={{ height: "100%", width: "100%" }}
          scrollWheelZoom={false}
        >
          <TileLayer
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          />

          <Circle
            center={[latitude, longitude]}
            radius={500}
            pathOptions={{
              color: "#16a34a",
              fillColor: "#16a34a",
              fillOpacity: 0.08,
              weight: 1,
            }}
          />

          <Marker position={[latitude, longitude]} icon={icons.userIcon}>
            <Popup>আপনার অবস্থান</Popup>
          </Marker>

          {reports.map((r) => (
            <Marker
              key={r.id}
              position={[r.latitude, r.longitude]}
              icon={icons.reportIcon}
            >
              <Popup>
                <div className="text-xs space-y-1 max-w-[200px]">
                  <p className="font-semibold text-gray-800">{r.title}</p>
                  <p className="text-gray-500">
                    {r.distanceKm.toFixed(2)} কিমি দূরে
                  </p>
                  <Link
                    href={`/report/${r.id}`}
                    target="_blank"
                    className="text-green-600 font-medium inline-flex items-center gap-1"
                  >
                    দেখুন <ExternalLink className="w-3 h-3" />
                  </Link>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>

      {hasNearby && (
        <ul className="divide-y divide-gray-100">
          {reports.slice(0, 3).map((r) => (
            <li key={r.id}>
              <Link
                href={`/report/${r.id}`}
                target="_blank"
                className="flex items-center justify-between gap-2 px-3 py-2 hover:bg-amber-50 transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-xs font-medium text-gray-800 truncate">
                    {r.title}
                  </p>
                  <p className="text-[11px] text-gray-500">
                    {r.distanceKm.toFixed(2)} কিমি দূরে
                  </p>
                </div>
                <ExternalLink className="w-3.5 h-3.5 text-amber-600 shrink-0" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
