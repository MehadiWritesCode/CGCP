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

import {
  MapPin,
  Sparkles,
  BarChart3,
  MessageCircle,
  ShieldCheck,
  Bell,
} from "lucide-react";
import { getT } from "@/lib/i18n/server";

export default async function FeaturesSection() {
  const t = await getT();
  const features = [
    {
      icon: MapPin,
      title: t("features.reportTitle"),
      desc: t("features.reportDesc"),
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      icon: Sparkles,
      title: t("features.verifyTitle"),
      desc: t("features.verifyDesc"),
      color: "text-purple-600",
      bg: "bg-purple-50",
    },
    {
      icon: BarChart3,
      title: t("features.statsTitle"),
      desc: t("features.statsDesc"),
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      icon: MessageCircle,
      title: t("features.chatbotTitle"),
      desc: t("features.chatbotDesc"),
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      icon: ShieldCheck,
      title: t("features.emergencyTitle"),
      desc: t("features.emergencyDesc"),
      color: "text-red-500",
      bg: "bg-red-50",
    },
    {
      icon: Bell,
      title: t("features.updatesTitle"),
      desc: t("features.updatesDesc"),
      color: "text-amber-600",
      bg: "bg-amber-50",
    },
  ];

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 sm:pb-20">
      <div className="text-center mb-8 sm:mb-10">
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-2">
          {t("features.eyebrow")}
        </p>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
          {t("features.heading")}
        </h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
        {features.map((f) => (
          <div
            key={f.title}
            className="bg-white rounded-xl border border-gray-100 p-5 hover:border-gray-200 hover:shadow-sm transition-all"
          >
            <div
              className={`w-9 h-9 rounded-lg ${f.bg} flex items-center justify-center mb-4`}
            >
              <f.icon className={`w-5 h-5 ${f.color}`} />
            </div>
            <h3 className="font-semibold text-gray-800 text-sm mb-1.5">
              {f.title}
            </h3>
            <p className="text-gray-400 text-xs leading-relaxed">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
