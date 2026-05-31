import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Hospital,
  Phone,
  ClipboardList,
  Bot,
  MapPin,
  ShieldCheck,
  BarChart3,
  MessageCircle,
  Bell,
  ArrowRight,
  ChevronRight,
} from "lucide-react";

const publicServices = [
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
    icon: ClipboardList,
    label: "পরীক্ষার ফলাফল",
    sub: "SSC, HSC ও অন্যান্য",
    href: "/services/exam-results",
    color: "text-blue-600",
    bg: "bg-blue-50",
    border: "hover:border-blue-200",
  },
];

const stats = [
  { label: "মোট রিপোর্ট", value: "১২,৪৩০+" },
  { label: "সমাধান হয়েছে", value: "৮,৯২০+" },
  { label: "নিবন্ধিত নাগরিক", value: "৫০,০০০+" },
  { label: "সমাধানের হার", value: "৭২%" },
];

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

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#f8faf8]">
      {/* ── Navbar — fixed sticky, no scroll ──────────── */}
      <header className="bg-white border-b border-gray-100 fixed top-0 left-0 right-0 z-50">
        <nav className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <div className="w-7 h-7 rounded-md bg-green-600 flex items-center justify-center shrink-0">
              <span className="text-white text-xs font-bold">স</span>
            </div>
            <span className="font-bold text-gray-900 text-sm tracking-wide">
              CGCP
            </span>
            <span className="hidden sm:inline text-xs text-gray-400 ml-1">
              নাগরিক পোর্টাল
            </span>
          </Link>

          <div className="flex items-center gap-1.5">
            <Link href="/chatbot" className="hidden sm:block">
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-600 text-xs h-8 px-3 gap-1.5"
              >
                <Bot className="w-3.5 h-3.5" />
                AI সহায়তা
              </Button>
            </Link>
            <Link href="/login">
              <Button
                variant="ghost"
                size="sm"
                className="text-gray-600 text-xs h-8 px-3"
              >
                প্রবেশ করুন
              </Button>
            </Link>
            <Link href="/register">
              <Button
                size="sm"
                className="bg-green-600 hover:bg-green-700 text-white text-xs h-8 px-4"
              >
                নিবন্ধন
              </Button>
            </Link>
          </div>
        </nav>
      </header>

      {/* navbar height offset */}
      <div className="h-14" />

      {/* ── Hero ───────────────────────────────────────── */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-12 sm:py-20">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 border border-green-200 text-xs font-medium px-3 py-1.5 rounded-full mb-5">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block shrink-0"></span>
              🇧🇩 বাংলাদেশ সরকারের ডিজিটাল নাগরিক সেবা
            </div>

            <h1 className="text-[2rem] sm:text-4xl md:text-[2.75rem] font-bold text-gray-900 leading-[1.2] mb-4">
              নাগরিক ও সরকারের মধ্যে{" "}
              <span className="text-green-600 relative inline-block">
                সেতুবন্ধন
                <span className="absolute -bottom-1 left-0 w-full h-0.5 bg-green-200 rounded-full" />
              </span>
            </h1>

            <p className="text-gray-500 text-sm sm:text-base leading-relaxed mb-7 max-w-lg">
              রাস্তার সমস্যা, বিদ্যুৎ বিভ্রাট, অপরাধ বা যেকোনো নাগরিক সমস্যা
              সরাসরি কর্তৃপক্ষের কাছে পৌঁছে দিন। স্বচ্ছতা ও জবাবদিহিতা নিশ্চিত
              করুন।
            </p>

            <div className="flex flex-col sm:flex-row gap-3">
              <Link href="/register" className="w-full sm:w-auto">
                <Button className="h-11 w-full sm:w-auto px-7 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold shadow-sm shadow-green-200">
                  এখনই শুরু করুন
                  <ArrowRight className="w-4 h-4 ml-1.5" />
                </Button>
              </Link>
              <Link href="/chatbot" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  className="h-11 w-full sm:w-auto px-7 text-sm text-green-600 border-green-200 hover:bg-green-50 gap-2"
                >
                  <Bot className="w-4 h-4" />
                  AI সহায়তা নিন
                </Button>
              </Link>
              <Link href="/public-stats" className="w-full sm:w-auto">
                <Button
                  variant="outline"
                  className="h-11 w-full sm:w-auto px-7 text-sm text-gray-600 border-gray-200 hover:bg-gray-50"
                >
                  পরিসংখ্যান দেখুন
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Quick Access ───────────────────────────────── */}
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
                  আইন, স্বাস্থ্য, কৃষি ও শিক্ষা বিষয়ে যেকোনো প্রশ্ন —
                  বিনামূল্যে, লগইন ছাড়াই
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

      {/* ── Stats ──────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-6 sm:pb-10">
        <div className="bg-green-600 rounded-2xl py-8 sm:py-10 px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {stats.map((s) => (
              <div key={s.label}>
                <p className="text-2xl sm:text-3xl font-bold text-white">
                  {s.value}
                </p>
                <p className="text-green-200 text-xs sm:text-sm mt-1">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ───────────────────────────────────── */}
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

      {/* ── CTA ────────────────────────────────────────── */}
      <section className="border-t border-gray-100 bg-white py-12 sm:py-16">
        <div className="max-w-xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-[11px] font-semibold text-gray-400 uppercase tracking-widest mb-3">
            আজই যোগ দিন
          </p>
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">
            একটি উন্নত বাংলাদেশ গড়ুন
          </h2>
          <p className="text-gray-400 text-sm mb-7">
            লক্ষ লক্ষ নাগরিকের সাথে যুক্ত হোন — বিনামূল্যে
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/register" className="w-full sm:w-auto">
              <Button className="h-11 px-9 bg-green-600 hover:bg-green-700 text-white text-sm font-semibold w-full shadow-sm shadow-green-200">
                বিনামূল্যে নিবন্ধন করুন
              </Button>
            </Link>
            <Link href="/chatbot" className="w-full sm:w-auto">
              <Button
                variant="outline"
                className="h-11 px-9 text-sm text-green-600 border-green-200 hover:bg-green-50 w-full gap-2"
              >
                <Bot className="w-4 h-4" />
                AI সহায়তা নিন
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* ── Footer ─────────────────────────────────────── */}
      <footer className="border-t border-gray-100 bg-white py-5 text-center">
        <p className="text-xs text-gray-400">
          © ২০২৪ CGCP — নাগরিক সরকার সংযোগ প্ল্যাটফর্ম | বাংলাদেশ সরকার
        </p>
      </footer>
    </main>
  );
}
