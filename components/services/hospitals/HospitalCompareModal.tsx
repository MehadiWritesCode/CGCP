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

import { X, BedDouble, Phone, AlertCircle, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLocale, useT } from "@/lib/i18n/client";
import { localizeDigits } from "@/lib/i18n/translate";
import { localizeLocation } from "@/lib/i18n/location";
import { formatDistance } from "./hospitalUtils";

interface Hospital {
  id: string;
  name: string;
  type: string | null;
  phone: string | null;
  emergency_phone: string | null;
  address: string | null;
  district: string | null;
  upazila: string | null;
  beds: number | null;
  has_emergency: boolean | null;
  distance?: number;
}

interface CompareModalProps {
  hospitals: Hospital[];
  onClose: () => void;
  onRemove: (id: string) => void;
}

export default function HospitalCompareModal({
  hospitals,
  onClose,
  onRemove,
}: CompareModalProps) {
  const t = useT();
  const locale = useLocale();

  const rows = [
    {
      key: "type",
      label: t("hosp.cmp.type"),
      render: (h: Hospital) => h.type ?? "—",
    },
    {
      key: "area",
      label: t("hosp.cmp.area"),
      render: (h: Hospital) =>
        [
          localizeLocation("upazila", h.upazila, locale),
          localizeLocation("district", h.district, locale),
        ]
          .filter(Boolean)
          .join(", ") || "—",
    },
    {
      key: "beds",
      label: t("hosp.cmp.beds"),
      render: (h: Hospital) =>
        h.beds ? (
          <span className="flex items-center gap-1">
            <BedDouble className="w-3.5 h-3.5 text-gray-400" />
            {localizeDigits(h.beds, locale)}
          </span>
        ) : (
          "—"
        ),
    },
    {
      key: "emergency",
      label: t("hosp.cmp.emergency"),
      render: (h: Hospital) =>
        h.has_emergency ? (
          <span className="text-red-500 font-medium flex items-center gap-1">
            <AlertCircle className="w-3.5 h-3.5" /> {t("hosp.cmp.yes")}
          </span>
        ) : (
          <span className="text-gray-400">{t("hosp.cmp.no")}</span>
        ),
    },
    {
      key: "phone",
      label: t("hosp.cmp.phone"),
      render: (h: Hospital) =>
        h.phone ? (
          <a
            href={`tel:${h.phone}`}
            className="text-green-600 flex items-center gap-1"
          >
            <Phone className="w-3.5 h-3.5" /> {h.phone}
          </a>
        ) : (
          "—"
        ),
    },
    {
      key: "emergencyPhone",
      label: t("hosp.cmp.emergencyPhone"),
      render: (h: Hospital) =>
        h.emergency_phone ? (
          <a
            href={`tel:${h.emergency_phone}`}
            className="text-red-500 flex items-center gap-1"
          >
            <Phone className="w-3.5 h-3.5" /> {h.emergency_phone}
          </a>
        ) : (
          "—"
        ),
    },
    {
      key: "distance",
      label: t("hosp.cmp.distance"),
      render: (h: Hospital) =>
        h.distance !== undefined ? formatDistance(h.distance, t, locale) : "—",
    },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4">
      <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[85vh] overflow-auto shadow-xl">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between">
          <h2 className="font-semibold text-sm text-gray-800">
            {t("hosp.cmp.title", {
              n: localizeDigits(hospitals.length, locale),
            })}
          </h2>
          <button onClick={onClose}>
            <X className="w-4 h-4 text-gray-500" />
          </button>
        </div>

        {/* Hospital name headers */}
        <div
          className="grid gap-2 p-4 pb-2"
          style={{
            gridTemplateColumns: `120px repeat(${hospitals.length}, 1fr)`,
          }}
        >
          <div />
          {hospitals.map((h) => (
            <div key={h.id} className="text-center relative">
              <button
                onClick={() => onRemove(h.id)}
                className="absolute -top-1 -right-1 w-4 h-4 bg-gray-200 hover:bg-red-100 rounded-full flex items-center justify-center"
              >
                <X className="w-2.5 h-2.5 text-gray-500" />
              </button>
              <p className="text-xs font-semibold text-gray-800 leading-tight pr-3">
                {h.name}
              </p>
            </div>
          ))}
        </div>

        {/* Comparison rows */}
        <div className="px-4 pb-4 space-y-0">
          {rows.map((row, i) => (
            <div
              key={row.key}
              className={`grid gap-2 py-2.5 ${i !== rows.length - 1 ? "border-b border-gray-50" : ""}`}
              style={{
                gridTemplateColumns: `120px repeat(${hospitals.length}, 1fr)`,
              }}
            >
              <span className="text-xs text-gray-400 font-medium self-center">
                {row.label}
              </span>
              {hospitals.map((h) => (
                <div
                  key={h.id}
                  className="text-xs text-gray-700 text-center self-center"
                >
                  {row.render(h)}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Actions */}
        <div className="sticky bottom-0 bg-white border-t border-gray-100 p-3">
          <Button
            variant="outline"
            size="sm"
            className="w-full text-xs h-8"
            onClick={onClose}
          >
            {t("hosp.cmp.close")}
          </Button>
        </div>
      </div>
    </div>
  );
}
