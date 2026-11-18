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

export function ToggleRow({
  icon,
  title,
  subtitle,
  active,
  activeColor,
  onClick,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  active: boolean;
  activeColor: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-2xl border-2 transition-all duration-200 text-left
        ${active ? activeColor : "border-gray-100 bg-white hover:border-gray-200 hover:bg-gray-50"}
      `}
    >
      <div
        className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-colors ${active ? "bg-white/30" : "bg-gray-100"}`}
      >
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p
          className={`text-[13px] font-semibold ${active ? "text-white" : "text-gray-800"}`}
        >
          {title}
        </p>
        <p
          className={`text-[11px] mt-0.5 ${active ? "text-white/70" : "text-gray-400"}`}
        >
          {subtitle}
        </p>
      </div>
      <div
        className={`w-11 h-6 rounded-full transition-colors shrink-0 ${active ? "bg-white/40" : "bg-gray-200"}`}
      >
        <div
          className={`w-5 h-5 bg-white rounded-full shadow-sm mt-0.5 transition-transform duration-200 ${active ? "translate-x-5" : "translate-x-0.5"}`}
        />
      </div>
    </button>
  );
}
