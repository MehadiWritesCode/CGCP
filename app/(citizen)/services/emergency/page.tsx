"use client";

import { Topbar } from "@/components/layout/citizen/Topbar";
import {
  Phone,
  AlertTriangle,
  Shield,
  Flame,
  Heart,
  Ambulance,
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
        icon: "🆘",
        primary: true,
      },
      {
        name: "স্বাস্থ্য বাতায়ন",
        number: "16110",
        desc: "স্বাস্থ্য সেবা হেল্পলাইন",
        icon: "🏥",
        primary: false,
      },
      {
        name: "জাতীয় হেল্পলাইন",
        number: "333",
        desc: "সরকারি সেবা তথ্য",
        icon: "📞",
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
        icon: "🚔",
        primary: true,
      },
      {
        name: "র‍্যাব হেল্পলাইন",
        number: "01711-689999",
        desc: "র‍্যাপিড অ্যাকশন ব্যাটালিয়ন",
        icon: "🛡️",
        primary: false,
      },
      {
        name: "ট্যুরিস্ট পুলিশ",
        number: "01769-690000",
        desc: "পর্যটন নিরাপত্তা",
        icon: "👮",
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
        icon: "🚒",
        primary: true,
      },
      {
        name: "ফায়ার হেডকোয়ার্টার",
        number: "02-9555555",
        desc: "ফায়ার সার্ভিস সদর দপ্তর",
        icon: "🔥",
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
        icon: "🚑",
        primary: true,
      },
      {
        name: "বিষক্রিয়া নিয়ন্ত্রণ",
        number: "01779-235352",
        desc: "বিষক্রিয়া জরুরি সেবা",
        icon: "☠️",
        primary: false,
      },
      {
        name: "মানসিক স্বাস্থ্য",
        number: "16789",
        desc: "মানসিক স্বাস্থ্য হেল্পলাইন",
        icon: "💚",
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
        icon: "👩",
        primary: true,
      },
      {
        name: "চাইল্ড হেল্পলাইন",
        number: "1098",
        desc: "শিশু সুরক্ষা হেল্পলাইন",
        icon: "👶",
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
        icon: "🌪️",
        primary: true,
      },
      {
        name: "বন্যা সতর্কতা",
        number: "01711-666222",
        desc: "বন্যা পূর্বাভাস ও সতর্কতা",
        icon: "🌊",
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
    badge: string;
    badgeText: string;
    btn: string;
    btnText: string;
  }
> = {
  red: {
    bg: "bg-red-50",
    border: "border-red-100",
    badge: "bg-red-100",
    badgeText: "text-red-700",
    btn: "bg-red-500 hover:bg-red-600",
    btnText: "text-white",
  },
  blue: {
    bg: "bg-blue-50",
    border: "border-blue-100",
    badge: "bg-blue-100",
    badgeText: "text-blue-700",
    btn: "bg-blue-500 hover:bg-blue-600",
    btnText: "text-white",
  },
  orange: {
    bg: "bg-orange-50",
    border: "border-orange-100",
    badge: "bg-orange-100",
    badgeText: "text-orange-700",
    btn: "bg-orange-500 hover:bg-orange-600",
    btnText: "text-white",
  },
  green: {
    bg: "bg-green-50",
    border: "border-green-100",
    badge: "bg-green-100",
    badgeText: "text-green-700",
    btn: "bg-green-500 hover:bg-green-600",
    btnText: "text-white",
  },
  purple: {
    bg: "bg-purple-50",
    border: "border-purple-100",
    badge: "bg-purple-100",
    badgeText: "text-purple-700",
    btn: "bg-purple-500 hover:bg-purple-600",
    btnText: "text-white",
  },
  yellow: {
    bg: "bg-yellow-50",
    border: "border-yellow-100",
    badge: "bg-yellow-100",
    badgeText: "text-yellow-700",
    btn: "bg-yellow-500 hover:bg-yellow-600",
    btnText: "text-white",
  },
};

export default function EmergencyPage() {
  return (
    <div className="flex flex-col min-h-screen pb-20 md:pb-0">
      <Topbar title="জরুরি সেবা" />

      <main className="flex-1 px-4 md:px-6 py-6 max-w-3xl w-full mx-auto space-y-5">
        {/* Top Emergency Banner */}
        <div className="bg-red-600 rounded-2xl p-5 text-white">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="font-bold text-lg">জাতীয় জরুরি নম্বর</p>
              <p className="text-red-100 text-sm">
                যেকোনো জরুরি অবস্থায় কল করুন
              </p>
            </div>
          </div>
          <a href="tel:999" className="block">
            <div className="bg-white rounded-xl p-4 flex items-center justify-between">
              <div>
                <p className="text-3xl font-bold text-red-600">999</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  পুলিশ • ফায়ার • অ্যাম্বুলেন্স
                </p>
              </div>
              <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center">
                <Phone className="w-5 h-5 text-red-600" />
              </div>
            </div>
          </a>
        </div>

        {/* Quick Access */}
        <div className="grid grid-cols-4 gap-2">
          {[
            {
              label: "পুলিশ",
              number: "100",
              icon: Shield,
              color: "text-blue-600",
              bg: "bg-blue-50",
            },
            {
              label: "ফায়ার",
              number: "102",
              icon: Flame,
              color: "text-orange-600",
              bg: "bg-orange-50",
            },
            {
              label: "অ্যাম্বুলেন্স",
              number: "199",
              icon: Heart,
              color: "text-green-600",
              bg: "bg-green-50",
            },
            {
              label: "স্বাস্থ্য",
              number: "16110",
              icon: Heart,
              color: "text-purple-600",
              bg: "bg-purple-50",
            },
          ].map((item) => (
            <a key={item.number} href={`tel:${item.number}`}>
              <div
                className={`${item.bg} rounded-xl p-3 flex flex-col items-center gap-2 border border-transparent hover:border-gray-200 transition-all`}
              >
                <item.icon className={`w-5 h-5 ${item.color}`} />
                <p className={`text-sm font-bold ${item.color}`}>
                  {item.number}
                </p>
                <p className="text-xs text-gray-500 text-center leading-tight">
                  {item.label}
                </p>
              </div>
            </a>
          ))}
        </div>

        {/* All Services */}
        <div className="space-y-4">
          {emergencyServices.map((group) => {
            const colors = colorMap[group.color];
            return (
              <div
                key={group.category}
                className={`rounded-xl border ${colors.border} overflow-hidden`}
              >
                {/* Category Header */}
                <div
                  className={`${colors.bg} px-4 py-3 border-b ${colors.border}`}
                >
                  <h3 className={`font-semibold text-sm ${colors.badgeText}`}>
                    {group.category}
                  </h3>
                </div>

                {/* Services */}
                <div className="bg-white divide-y divide-gray-50">
                  {group.services.map((service) => (
                    <div
                      key={service.number}
                      className="flex items-center gap-3 px-4 py-3.5"
                    >
                      <div
                        className={`w-9 h-9 rounded-full ${colors.bg} flex items-center justify-center shrink-0 text-lg`}
                      >
                        {service.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800">
                          {service.name}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          {service.desc}
                        </p>
                      </div>
                      <a href={`tel:${service.number}`}>
                        <div
                          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg ${
                            service.primary
                              ? `${colors.btn} ${colors.btnText}`
                              : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                          } transition-colors`}
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span className="text-sm font-semibold">
                            {service.number}
                          </span>
                        </div>
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Note */}
        <div className="bg-gray-50 rounded-xl border border-gray-100 p-4">
          <p className="text-xs text-gray-500 leading-relaxed text-center">
            ⚠️ জরুরি সেবা নম্বরগুলো বাংলাদেশ সরকার কর্তৃক অনুমোদিত। মিথ্যা কল
            করা আইনত দণ্ডনীয় অপরাধ।
          </p>
        </div>
      </main>
    </div>
  );
}
