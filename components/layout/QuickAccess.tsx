import Link from "next/link";
import {
  Hospital,
  Phone,
  Bot,
  ChevronRight,
  ArrowRight,
  CloudRain,
  ShoppingCart,
} from "lucide-react";
import { Map } from "lucide-react";

const publicServices = [
  {
    icon: ShoppingCart,
    label: "বাজার দর",
    sub: "নিত্যপ্রয়োজনীয় পণ্যের মূল্য তালিকা",
    href: "/services/bazar-dor",
    color: "text-amber-600",
    bg: "bg-amber-50",
    border: "hover:border-amber-200",
  },
  {
    icon: CloudRain,
    label: "আবহাওয়া",
    sub: "লাইভ আবহাওয়া ও বৃষ্টির পূর্বাভাস",
    href: "/services/weather",
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "hover:border-blue-200",
  },
  {
    icon: Hospital,
    label: "হাসপাতাল খুঁজুন",
    sub: "কাছের হাসপাতাল ও ক্লিনিক",
    href: "/services/hospitals",
    color: "text-green-600",
    bg: "bg-green-50",
    border: "hover:border-green-200",
  },
  {
    icon: Phone,
    label: "জরুরি সেবা",
    sub: "ফায়ার, পুলিশ, অ্যাম্বুলেন্স",
    href: "/services/emergency",
    color: "text-red-600",
    bg: "bg-red-50",
    border: "hover:border-red-200",
  },
  {
    icon: Map,
    label: "লাইভ ম্যাপ",
    sub: "রিপোর্ট, হাসপাতাল, থানা",
    href: "/map",
    color: "text-purple-600",
    bg: "bg-purple-50",
    border: "hover:border-purple-200",
  },
];

export default function QuickAccess() {
  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Services */}
        <div className="lg:col-span-2 flex flex-col gap-3">
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest">
            জনসেবা — লগইন ছাড়াই
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {publicServices.map((s) => (
              <Link key={s.href} href={s.href}>
                <div
                  className={`flex flex-row sm:flex-col gap-3 p-4 bg-white rounded-2xl border border-gray-100 ${s.border} hover:shadow-sm transition-all group h-full items-center sm:items-start`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl ${s.bg} flex items-center justify-center shrink-0`}
                  >
                    <s.icon className={`w-5 h-5 ${s.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-800 text-sm">
                      {s.label}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">{s.sub}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-gray-300 group-hover:text-gray-500 transition-colors shrink-0" />
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* AI Card */}
        <Link href="/chatbot" className="lg:col-span-1">
          <div className="h-full bg-green-600 rounded-2xl p-5 sm:p-6 flex flex-col justify-between hover:bg-green-700 transition-colors cursor-pointer min-h-[160px] sm:min-h-[200px]">
            <div>
              <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center mb-4">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <h3 className="font-bold text-white text-base leading-snug mb-2">
                CGCP AI সহায়ক
              </h3>
              <p className="text-green-100 text-xs leading-relaxed">
                আইন, স্বাস্থ্য, কৃষি ও শিক্ষা বিষয়ে যেকোনো প্রশ্ন — বিনামূল্যে,
                লগইন ছাড়াই
              </p>
            </div>
            <div className="mt-5 flex items-center gap-2 text-white text-sm font-semibold">
              জিজ্ঞেস করুন
              <ArrowRight className="w-4 h-4" />
            </div>
          </div>
        </Link>
      </div>
    </section>
  );
}
