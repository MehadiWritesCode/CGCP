"use client";

import { useState, useEffect } from "react";
import { getStatusBadge } from "./lib/utils";
import type { CGCPReport } from "./types/types";

type Props = {
  report: CGCPReport | null;
  onClose: () => void;
};

export function BottomSheet({ report, onClose }: Props) {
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
          >
            ✕
          </button>
        </div>
        {report.address && (
          <div className="flex items-center gap-1.5 text-xs text-gray-500 mb-3">
            📍 {report.address}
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
