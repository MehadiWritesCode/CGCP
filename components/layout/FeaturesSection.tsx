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
  Bot,
  BarChart3,
  MessageCircle,
  ShieldCheck,
  Bell,
} from "lucide-react";

const features = [
  {
    icon: MapPin,
    title: "সমস্যা রিপোর্ট করুন",
    desc: "ছবি ও ভিডিওসহ যেকোনো নাগরিক সমস্যা সরাসরি সংশ্লিষ্ট বিভাগে পাঠান।",
    color: "text-green-600",
    bg: "bg-green-50",
  },
  {
    icon: Bot,
    title: "AI যাচাইকরণ",
    desc: "কৃত্রিম বুদ্ধিমত্তা দিয়ে রিপোর্ট যাচাই করা হয়, যা প্রতারণামূলক রিপোর্ট ঠেকায়।",
    color: "text-purple-600",
    bg: "bg-purple-50",
  },
  {
    icon: BarChart3,
    title: "স্বচ্ছ পরিসংখ্যান",
    desc: "কতটি সমস্যা সমাধান হয়েছে তা সবাই দেখতে পারে — জবাবদিহিতা নিশ্চিত।",
    color: "text-blue-600",
    bg: "bg-blue-50",
  },
  {
    icon: MessageCircle,
    title: "AI চ্যাটবট",
    desc: "আইন, স্বাস্থ্য, কৃষি ও শিক্ষা বিষয়ে যেকোনো প্রশ্নের উত্তর পান।",
    color: "text-green-600",
    bg: "bg-green-50",
  },
  {
    icon: ShieldCheck,
    title: "জরুরি সেবা",
    desc: "কাছের হাসপাতাল, ফায়ার সার্ভিস ও পুলিশ স্টেশন খুঁজে পান সহজেই।",
    color: "text-red-500",
    bg: "bg-red-50",
  },
  {
    icon: Bell,
    title: "রিয়েল-টাইম আপডেট",
    desc: "আপনার রিপোর্টের অগ্রগতি সম্পর্কে তাৎক্ষণিক বিজ্ঞপ্তি পান।",
    color: "text-amber-600",
    bg: "bg-amber-50",
  },
];

export default function FeaturesSection() {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 sm:pb-20">
      <div className="text-center mb-8 sm:mb-10">
        <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-2">
          সুবিধাসমূহ
        </p>
        <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
          কেন CGCP ব্যবহার করবেন?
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
