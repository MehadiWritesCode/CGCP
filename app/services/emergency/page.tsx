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
} from "lucide-react";

const emergencyServices = [
  {
    category: "জাতীয় জরুরি সেবা",
    color: "red",
    services: [
      {
        name: "জাতীয় জরুরি সেবা",
        number: "999",
        desc: "পুলিশ, ফায়ার, অ্যাম্বুলেন্স",
        icon: AlertTriangle,
        primary: true,
      },
      {
        name: "স্বাস্থ্য বাতায়ন",
        number: "16110",
        desc: "স্বাস্থ্য সেবা হেল্পলাইন",
        icon: Heart,
        primary: false,
      },
      {
        name: "জাতীয় হেল্পলাইন",
        number: "333",
        desc: "সরকারি সেবা তথ্য",
        icon: Phone,
        primary: false,
      },
    ],
  },
  {
    category: "পুলিশ সেবা",
    color: "blue",
    services: [
      {
        name: "পুলিশ হেল্পলাইন",
        number: "100",
        desc: "জরুরি পুলিশ সহায়তা",
        icon: Shield,
        primary: true,
      },
      {
        name: "র‍্যাব হেল্পলাইন",
        number: "01711-689999",
        desc: "র‍্যাপিড অ্যাকশন ব্যাটালিয়ন",
        icon: ShieldCheck,
        primary: false,
      },
      {
        name: "ট্যুরিস্ট পুলিশ",
        number: "01769-690000",
        desc: "পর্যটন নিরাপত্তা",
        icon: Users,
        primary: false,
      },
    ],
  },
  {
    category: "ফায়ার সার্ভিস",
    color: "orange",
    services: [
      {
        name: "ফায়ার সার্ভিস",
        number: "102",
        desc: "অগ্নিকাণ্ড ও উদ্ধার",
        icon: Flame,
        primary: true,
      },
      {
        name: "ফায়ার হেডকোয়ার্টার",
        number: "02-9555555",
        desc: "ফায়ার সার্ভিস সদর দপ্তর",
        icon: Flame,
        primary: false,
      },
    ],
  },
  {
    category: "স্বাস্থ্য সেবা",
    color: "green",
    services: [
      {
        name: "অ্যাম্বুলেন্স",
        number: "199",
        desc: "জরুরি অ্যাম্বুলেন্স সেবা",
        icon: Ambulance,
        primary: true,
      },
      {
        name: "বিষক্রিয়া নিয়ন্ত্রণ",
        number: "01779-235352",
        desc: "বিষক্রিয়া জরুরি সেবা",
        icon: AlertTriangle,
        primary: false,
      },
      {
        name: "মানসিক স্বাস্থ্য",
        number: "16789",
        desc: "মানসিক স্বাস্থ্য হেল্পলাইন",
        icon: Heart,
        primary: false,
      },
    ],
  },
  {
    category: "নারী ও শিশু সুরক্ষা",
    color: "purple",
    services: [
      {
        name: "নারী নির্যাতন হেল্পলাইন",
        number: "109",
        desc: "নারী ও শিশু নির্যাতন প্রতিরোধ",
        icon: ShieldCheck,
        primary: true,
      },
      {
        name: "চাইল্ড হেল্পলাইন",
        number: "1098",
        desc: "শিশু সুরক্ষা হেল্পলাইন",
        icon: Heart,
        primary: false,
      },
    ],
  },
  {
    category: "দুর্যোগ ব্যবস্থাপনা",
    color: "yellow",
    services: [
      {
        name: "দুর্যোগ হেল্পলাইন",
        number: "1090",
        desc: "প্রাকৃতিক দুর্যোগ সহায়তা",
        icon: CloudLightning,
        primary: true,
      },
      {
        name: "বন্যা সতর্কতা",
        number: "01711-666222",
        desc: "বন্যা পূর্বাভাস ও সতর্কতা",
        icon: CloudLightning,
        primary: false,
      },
    ],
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
              <p className="font-bold text-base">জাতীয় জরুরি নম্বর</p>
              <p className="text-red-200 text-xs">
                যেকোনো জরুরি অবস্থায় কল করুন
              </p>
            </div>
          </div>
          <a href="tel:999">
            <div className="bg-white rounded-xl p-4 flex items-center justify-between active:scale-[0.98] transition-transform">
              <div>
                <p className="text-3xl font-bold text-red-600 tracking-tight">
                  999
                </p>
                <p className="text-[11px] text-gray-400 mt-0.5">
                  পুলিশ • ফায়ার • অ্যাম্বুলেন্স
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
              দ্রুত কল করুন
            </span>
          </div>
          <div className="grid grid-cols-4 gap-0 divide-x divide-gray-50">
            {[
              {
                label: "পুলিশ",
                number: "100",
                Icon: Shield,
                color: "text-blue-600",
                bg: "bg-blue-50",
              },
              {
                label: "ফায়ার",
                number: "102",
                Icon: Flame,
                color: "text-orange-600",
                bg: "bg-orange-50",
              },
              {
                label: "অ্যাম্বুলেন্স",
                number: "199",
                Icon: Ambulance,
                color: "text-green-600",
                bg: "bg-green-50",
              },
              {
                label: "স্বাস্থ্য",
                number: "16110",
                Icon: Heart,
                color: "text-purple-600",
                bg: "bg-purple-50",
              },
            ].map((item) => (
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
                    {item.label}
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
                key={group.category}
                className="bg-white md:rounded-2xl md:border md:border-gray-100 md:shadow-sm -mx-4 md:mx-0 overflow-hidden"
              >
                {/* Header */}
                <div
                  className={`px-4 py-3 border-b border-gray-50 ${colors.bg}`}
                >
                  <h3
                    className={`font-semibold text-[13px] ${colors.badgeText}`}
                  >
                    {group.category}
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
                            {service.name}
                          </p>
                          <p className="text-[11px] text-gray-400 mt-0.5">
                            {service.desc}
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
            জরুরি সেবা নম্বরগুলো বাংলাদেশ সরকার কর্তৃক অনুমোদিত। মিথ্যা কল করা
            আইনত দণ্ডনীয় অপরাধ।
          </p>
        </div>
      </main>
    </div>
  );
}
