"use client";

import { useState, useEffect } from "react";
import { AlertTriangle, X, MapPin } from "lucide-react";
import type { POI, SOSResult } from "../map/types/types";
import { haversineDistance, formatDistance } from "../map/lib/utils";

type Props = {
  userLat: number;
  userLng: number;
  result: SOSResult | null;
  loading: boolean;
  selectedPOI: POI | null;
  onClose: () => void;
  /** Fly map + set as route target */
  onSelectPOI: (poi: POI) => void;
};

const SECTIONS = [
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

export function SOSModal({
  userLat,
  userLng,
  result,
  loading,
  selectedPOI,
  onClose,
  onSelectPOI,
}: Props) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setOpen(true), 10);
    return () => clearTimeout(id);
  }, []);

  const close = () => {
    setOpen(false);
    setTimeout(onClose, 220);
  };

  return (
    <div
      className="absolute inset-0 z-[3000] flex items-end transition-opacity duration-200"
      style={{ background: "rgba(0,0,0,0.55)", opacity: open ? 1 : 0 }}
      onClick={(e) => e.target === e.currentTarget && close()}
    >
      <div
        className="w-full bg-white overflow-y-auto transition-transform duration-300 ease-out"
        style={{
          borderRadius: "20px 20px 0 0",
          maxHeight:
            "min(80dvh, calc(100dvh - env(safe-area-inset-bottom, 0px) - 80px))",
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
            SECTIONS.map(({ key, label, emoji, color }) => {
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
                      const distKm = haversineDistance(
                        userLat,
                        userLng,
                        poi.lat,
                        poi.lng,
                      );
                      const isSelected = selectedPOI?.id === poi.id;
                      return (
                        <div
                          key={poi.id}
                          className={`border rounded-2xl p-3 transition-colors ${
                            isSelected
                              ? "border-blue-300 bg-blue-50"
                              : "border-gray-100 bg-gray-50/70"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-[13px] text-gray-900 leading-snug mb-0.5">
                                {poi.name}
                              </p>
                              <p className="text-[11px] text-gray-400">
                                {formatDistance(distKm * 1000)} দূরে
                              </p>
                              {isSelected && (
                                <p className="text-[11px] text-blue-500 mt-0.5">
                                  রুট দেখানো হচ্ছে ↗
                                </p>
                              )}
                            </div>
                            <div className="flex gap-1.5 shrink-0">
                              <button
                                onClick={() => onSelectPOI(poi)}
                                className={`flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-[12px] transition-colors ${
                                  isSelected
                                    ? "bg-blue-500 border-blue-500 text-white"
                                    : "border-gray-200 bg-white text-gray-700 hover:bg-gray-50"
                                }`}
                              >
                                <MapPin className="w-3 h-3" />
                                {isSelected ? "দেখানো হচ্ছে" : "দেখুন"}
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
