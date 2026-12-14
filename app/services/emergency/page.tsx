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

import {
  Phone,
  AlertTriangle,
  Shield,
  Flame,
  Heart,
  Ambulance,
  ShieldCheck,
  Users,
  CloudLightning,
  type LucideIcon,
} from "lucide-react";
import { useT } from "@/lib/i18n/client";
import type { MessageKey } from "@/lib/i18n/translate";

type EmergencyService = {
  nameKey: MessageKey;
  descKey: MessageKey;
  number: string;
  icon: LucideIcon;
  primary: boolean;
};

type EmergencyGroup = {
  categoryKey: MessageKey;
  color: string;
  services: EmergencyService[];
};

const emergencyServices: EmergencyGroup[] = [
  {
    categoryKey: "em.cat.national",
    color: "red",
    services: [
      {
        nameKey: "em.s.natl.name",
        descKey: "em.s.natl.desc",
        number: "999",
        icon: AlertTriangle,
        primary: true,
      },
      {
        nameKey: "em.s.batayon.name",
        descKey: "em.s.batayon.desc",
        number: "16110",
        icon: Heart,
        primary: false,
      },
      {
        nameKey: "em.s.helpline333.name",
        descKey: "em.s.helpline333.desc",
        number: "333",
        icon: Phone,
        primary: false,
      },
    ],
  },
  {
    categoryKey: "em.cat.police",
    color: "blue",
    services: [
      {
        nameKey: "em.s.police.name",
        descKey: "em.s.police.desc",
        number: "100",
        icon: Shield,
        primary: true,
      },
      {
        nameKey: "em.s.rab.name",
        descKey: "em.s.rab.desc",
        number: "01711-689999",
        icon: ShieldCheck,
        primary: false,
      },
      {
        nameKey: "em.s.tourist.name",
        descKey: "em.s.tourist.desc",
        number: "01769-690000",
        icon: Users,
        primary: false,
      },
    ],
  },
  {
    categoryKey: "em.cat.fire",
    color: "orange",
    services: [
      {
        nameKey: "em.s.fire.name",
        descKey: "em.s.fire.desc",
        number: "102",
        icon: Flame,
        primary: true,
      },
      {
        nameKey: "em.s.firehq.name",
        descKey: "em.s.firehq.desc",
        number: "02-9555555",
        icon: Flame,
        primary: false,
      },
    ],
  },
  {
    categoryKey: "em.cat.health",
    color: "green",
    services: [
      {
        nameKey: "em.s.ambulance.name",
        descKey: "em.s.ambulance.desc",
        number: "199",
        icon: Ambulance,
        primary: true,
      },
      {
        nameKey: "em.s.poison.name",
        descKey: "em.s.poison.desc",
        number: "01779-235352",
        icon: AlertTriangle,
        primary: false,
      },
      {
        nameKey: "em.s.mental.name",
        descKey: "em.s.mental.desc",
        number: "16789",
        icon: Heart,
        primary: false,
      },
    ],
  },
  {
    categoryKey: "em.cat.women",
    color: "purple",
    services: [
      {
        nameKey: "em.s.women.name",
        descKey: "em.s.women.desc",
        number: "109",
        icon: ShieldCheck,
        primary: true,
      },
      {
        nameKey: "em.s.child.name",
        descKey: "em.s.child.desc",
        number: "1098",
        icon: Heart,
        primary: false,
      },
    ],
  },
  {
    categoryKey: "em.cat.disaster",
    color: "yellow",
    services: [
      {
        nameKey: "em.s.disaster.name",
        descKey: "em.s.disaster.desc",
        number: "1090",
        icon: CloudLightning,
        primary: true,
      },
      {
        nameKey: "em.s.flood.name",
        descKey: "em.s.flood.desc",
        number: "01711-666222",
        icon: CloudLightning,
        primary: false,
      },
    ],
  },
];

const quickCalls: {
  labelKey: MessageKey;
  number: string;
  Icon: LucideIcon;
  color: string;
  bg: string;
}[] = [
  {
    labelKey: "em.q.police",
    number: "100",
    Icon: Shield,
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    labelKey: "em.q.fire",
    number: "102",
    Icon: Flame,
    color: "text-orange-600",
    bg: "bg-orange-50",
  },
  {
    labelKey: "em.q.ambulance",
    number: "199",
    Icon: Ambulance,
    color: "text-green-600",
    bg: "bg-green-50",
  },
  {
    labelKey: "em.q.health",
    number: "16110",
    Icon: Heart,
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
];

const colorMap: Record<
  string,
  {
    bg: string;
    border: string;
    badgeText: string;
    btn: string;
    btnText: string;
    iconColor: string;
    iconBg: string;
  }
> = {
  red: {
    bg: "bg-red-50",
    border: "border-red-100",
    badgeText: "text-red-700",
    btn: "bg-red-500 hover:bg-red-600",
    btnText: "text-white",
    iconColor: "text-red-500",
    iconBg: "bg-red-100",
  },
  blue: {
    bg: "bg-blue-50",
    border: "border-blue-100",
    badgeText: "text-blue-700",
    btn: "bg-blue-500 hover:bg-blue-600",
    btnText: "text-white",
    iconColor: "text-blue-500",
    iconBg: "bg-blue-100",
  },
  orange: {
    bg: "bg-orange-50",
    border: "border-orange-100",
    badgeText: "text-orange-700",
    btn: "bg-orange-500 hover:bg-orange-600",
    btnText: "text-white",
    iconColor: "text-orange-500",
    iconBg: "bg-orange-100",
  },
  green: {
    bg: "bg-green-50",
    border: "border-green-100",
    badgeText: "text-green-700",
    btn: "bg-green-500 hover:bg-green-600",
    btnText: "text-white",
    iconColor: "text-green-500",
    iconBg: "bg-green-100",
  },
  purple: {
    bg: "bg-purple-50",
    border: "border-purple-100",
    badgeText: "text-purple-700",
    btn: "bg-purple-500 hover:bg-purple-600",
    btnText: "text-white",
    iconColor: "text-purple-500",
    iconBg: "bg-purple-100",
  },
  yellow: {
    bg: "bg-yellow-50",
    border: "border-yellow-100",
    badgeText: "text-yellow-700",
    btn: "bg-yellow-500 hover:bg-yellow-600",
    btnText: "text-white",
    iconColor: "text-yellow-600",
    iconBg: "bg-yellow-100",
  },
};

export default function EmergencyPage() {
  const t = useT();

  return (
    <div
      className="flex flex-col min-h-screen bg-gray-50"
      style={{ paddingBottom: "calc(56px + 1.25rem)" }}
    >
      <main className="flex-1 py-4 max-w-4xl w-full mx-auto space-y-3 px-4 md:px-6">
        {/* 999 Banner */}
        <div className="bg-red-600 md:rounded-2xl -mx-4 md:mx-0 p-5 text-white">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-11 h-11 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="font-bold text-base">{t("em.nationalNumber")}</p>
              <p className="text-red-200 text-xs">{t("em.callAny")}</p>
            </div>
          </div>
          <a href="tel:999">
            <div className="bg-white rounded-xl p-4 flex items-center justify-between active:scale-[0.98] transition-transform">
              <div>
                <p className="text-3xl font-bold text-red-600 tracking-tight">
                  999
                </p>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  {t("em.pfa")}
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-red-100 flex items-center justify-center">
                <Phone className="w-5 h-5 text-red-600" />
              </div>
            </div>
          </a>
        </div>

        {/* Quick Access */}
        <div className="bg-white md:rounded-2xl md:border md:border-gray-100 md:shadow-sm -mx-4 md:mx-0 overflow-hidden">
          <div className="px-4 pt-4 pb-3 border-b border-gray-50">
            <span className="text-[13px] font-semibold text-gray-800">
              {t("em.quickCall")}
            </span>
          </div>
          <div className="grid grid-cols-4 gap-0 divide-x divide-gray-50">
            {quickCalls.map((item) => (
              <a
                key={item.number}
                href={`tel:${item.number}`}
                className="block"
              >
                <div
                  className={`flex flex-col items-center gap-2 py-4 px-2 active:bg-gray-50 transition-colors`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl ${item.bg} flex items-center justify-center`}
                  >
                    <item.Icon className={`w-5 h-5 ${item.color}`} />
                  </div>
                  <p className={`text-sm font-bold ${item.color}`}>
                    {item.number}
                  </p>
                  <p className="text-[11px] text-gray-400 text-center leading-tight">
                    {t(item.labelKey)}
                  </p>
                </div>
              </a>
            ))}
          </div>
        </div>

        {/* All Services */}
        <div className="space-y-3">
          {emergencyServices.map((group) => {
            const colors = colorMap[group.color];
            return (
              <div
                key={group.categoryKey}
                className="bg-white md:rounded-2xl md:border md:border-gray-100 md:shadow-sm -mx-4 md:mx-0 overflow-hidden"
              >
                {/* Header */}
                <div
                  className={`px-4 py-3 border-b border-gray-50 ${colors.bg}`}
                >
                  <h3
                    className={`font-semibold text-[13px] ${colors.badgeText}`}
                  >
                    {t(group.categoryKey)}
                  </h3>
                </div>

                {/* Services list */}
                <div className="divide-y divide-gray-50">
                  {group.services.map((service) => {
                    const Icon = service.icon;
                    return (
                      <div
                        key={service.number}
                        className="flex items-center gap-3 px-4 py-3.5"
                      >
                        <div
                          className={`w-9 h-9 rounded-xl ${colors.iconBg} flex items-center justify-center shrink-0`}
                        >
                          <Icon className={`w-4 h-4 ${colors.iconColor}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-medium text-gray-800 truncate">
                            {t(service.nameKey)}
                          </p>
                          <p className="text-[11px] text-gray-400 mt-0.5">
                            {t(service.descKey)}
                          </p>
                        </div>
                        <a href={`tel:${service.number}`}>
                          <div
                            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl transition-colors ${
                              service.primary
                                ? `${colors.btn} ${colors.btnText}`
                                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                            }`}
                          >
                            <Phone className="w-3.5 h-3.5 shrink-0" />
                            <span className="text-[13px] font-semibold whitespace-nowrap">
                              {service.number}
                            </span>
                          </div>
                        </a>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Disclaimer */}
        <div className="bg-white md:rounded-2xl md:border md:border-gray-100 -mx-4 md:mx-0 px-4 py-4">
          <p className="text-[11px] text-gray-400 leading-relaxed text-center">
            {t("em.disclaimer")}
          </p>
        </div>
      </main>
    </div>
  );
}
