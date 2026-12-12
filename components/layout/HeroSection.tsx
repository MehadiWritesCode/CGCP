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

import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
  ArrowRight,
  Bot,
  BarChart2,
  ShieldCheck,
  MapPin,
  Eye,
} from "lucide-react";

const features = [
  { icon: ShieldCheck, label: "AI দিয়ে যাচাইকৃত রিপোর্ট" },
  { icon: MapPin, label: "লাইভ স্ট্যাটাস ট্র্যাকিং" },
  { icon: Eye, label: "সম্পূর্ণ স্বচ্ছতা" },
];

export default function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-white">
      {/* One background image for every screen size (it used to be two <Image>s:
          the hidden one was still downloaded, and the visible one on phones
          was not prioritised, so it became the slow LCP element).
          Phones: faint, full-bleed behind the text. md+: right side, full height. */}
      <div className="absolute inset-0 opacity-25 md:opacity-100 md:left-auto md:w-[62%] lg:w-[58%]">
        <Image
          src="/images/hero-bg.jpg"
          alt=""
          fill
          priority
          sizes="(min-width: 768px) 60vw, 100vw"
          className="object-cover object-[75%_bottom] md:object-[85%_center]"
        />

        {/* Left fade: blends the image into the section background (md+ only) */}
        <div className="absolute inset-y-0 left-0 hidden md:block w-2/5 bg-gradient-to-r from-white via-white/70 to-transparent" />

        {/* Top fade (md+ only) */}
        <div className="absolute inset-x-0 top-0 hidden md:block h-24 bg-gradient-to-b from-white/80 to-transparent" />
      </div>

      {/* Soft glow decoration */}
      <div className="pointer-events-none absolute -left-24 top-1/4 hidden md:block w-96 h-96 rounded-full bg-green-200/40 blur-3xl" />

      {/* Dot pattern decoration */}
      <div
        className="pointer-events-none absolute left-0 bottom-0 hidden md:block w-[40%] h-1/2 opacity-40"
        style={{
          backgroundImage:
            "radial-gradient(circle, #86efac 1.2px, transparent 1.2px)",
          backgroundSize: "22px 22px",
          maskImage: "linear-gradient(to top right, black, transparent 70%)",
          WebkitMaskImage:
            "linear-gradient(to top right, black, transparent 70%)",
        }}
      />

      {/* Content */}
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 md:px-8 py-14 sm:py-20 md:py-28 min-h-[520px] md:min-h-[600px] flex items-center">
        <div className="max-w-2xl">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 border border-green-200 text-xs font-medium px-3 py-1.5 rounded-full mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block shrink-0" />
            🇧🇩 বাংলাদেশ সরকারের ডিজিটাল নাগরিক সেবা
          </div>

          {/* Headline */}
          <h1 className="text-[1.85rem] sm:text-4xl md:text-[2.75rem] font-bold text-gray-900 leading-[1.2] mb-4">
            নাগরিক ও সরকারের মধ্যে{" "}
            <span className="text-green-600 relative inline-block">
              সেতুবন্ধন
              <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-green-300 rounded-full" />
            </span>
          </h1>

          {/* Subtext */}
          <p className="text-gray-600 text-sm sm:text-base leading-relaxed mb-7 max-w-lg">
            রাস্তার সমস্যা, বিদ্যুৎ বিভ্রাট, অপরাধ বা যেকোনো নাগরিক সমস্যা
            সরাসরি কর্তৃপক্ষের কাছে পৌঁছে দিন। স্বচ্ছতা ও জবাবদিহিতা নিশ্চিত
            করুন।
          </p>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 mb-8">
            <Link href="/register" className="w-full sm:w-auto">
              <Button className="h-11 w-full sm:w-auto px-7 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold shadow-md shadow-green-200">
                এখনই শুরু করুন
                <ArrowRight className="w-4 h-4 ml-1.5" />
              </Button>
            </Link>

            <Link href="/chatbot" className="w-full sm:w-auto">
              <Button
                variant="outline"
                className="h-11 w-full sm:w-auto px-5 text-sm text-green-700 border-green-200 bg-white/80 backdrop-blur hover:bg-green-50 gap-2"
              >
                <Bot className="w-4 h-4" />
                AI সহায়তা নিন
              </Button>
            </Link>

            <Link href="/public-stats" className="w-full sm:w-auto">
              <Button
                variant="outline"
                className="h-11 w-full sm:w-auto px-5 text-sm text-green-700 border-green-200 bg-white/80 backdrop-blur hover:bg-green-50 gap-2"
              >
                <BarChart2 className="w-4 h-4" />
                পরিসংখ্যান দেখুন
              </Button>
            </Link>
          </div>

          {/* Feature chips */}
          <div className="flex flex-wrap gap-2.5">
            {features.map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="inline-flex items-center gap-2 bg-white/80 backdrop-blur border border-green-100 text-gray-700 text-xs sm:text-sm px-3 py-1.5 rounded-full shadow-sm"
              >
                <Icon className="w-4 h-4 text-green-600" />
                {label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
