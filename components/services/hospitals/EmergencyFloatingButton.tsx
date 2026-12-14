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

import { useState } from "react";
import { Phone, X, AlertCircle } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import type { MessageKey } from "@/lib/i18n/translate";

const EMERGENCY_NUMBERS: { labelKey: MessageKey; number: string }[] = [
  { labelKey: "em.s.natl.name", number: "999" },
  { labelKey: "em.s.ambulance.name", number: "199" },
  { labelKey: "em.s.fire.name", number: "102" },
];

export default function EmergencyFloatingButton() {
  const t = useT();
  const [open, setOpen] = useState(false);

  return (
    <div className="fixed bottom-24 right-4 md:bottom-6 z-40 flex flex-col items-end gap-2">
      {/* Expanded options */}
      {open && (
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-3 space-y-2 min-w-[190px] animate-in slide-in-from-bottom-2 duration-150">
          <p className="text-xs font-semibold text-gray-500 px-1">
            {t("hosp.fab.title")}
          </p>
          {EMERGENCY_NUMBERS.map((e) => (
            <a
              key={e.number}
              href={`tel:${e.number}`}
              className="flex items-center justify-between px-3 py-2 rounded-xl bg-red-50 hover:bg-red-100 transition-colors group"
            >
              <span className="text-xs text-gray-700">{t(e.labelKey)}</span>
              <span className="text-sm font-bold text-red-600 flex items-center gap-1">
                <Phone className="w-3 h-3" />
                {e.number}
              </span>
            </a>
          ))}
        </div>
      )}

      {/* Main button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className={`w-14 h-14 rounded-full shadow-lg flex items-center justify-center transition-all duration-200 ${
          open
            ? "bg-gray-700 rotate-45"
            : "bg-red-500 hover:bg-red-600 animate-pulse"
        }`}
      >
        {open ? (
          <X className="w-5 h-5 text-white" />
        ) : (
          <AlertCircle className="w-6 h-6 text-white" />
        )}
      </button>
    </div>
  );
}
