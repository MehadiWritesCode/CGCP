import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="border-b border-gray-100 px-6 py-4 flex items-center justify-between max-w-6xl mx-auto">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-md bg-green-600 flex items-center justify-center">
            <span className="text-white text-sm font-bold">স</span>
          </div>
          <span className="font-semibold text-gray-800 tracking-wide">
            CGCP
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Link href="/chatbot">
            <Button
              variant="ghost"
              className="text-sm text-gray-600 gap-1.5 hidden sm:flex"
            >
              🤖 AI সহায়তা
            </Button>
          </Link>
          <Link href="/login">
            <Button variant="ghost" className="text-sm text-gray-600">
              প্রবেশ করুন
            </Button>
          </Link>
          <Link href="/register">
            <Button className="text-sm bg-green-600 hover:bg-green-700 text-white">
              নিবন্ধন করুন
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-6xl mx-auto px-6 pt-20 pb-24 flex flex-col items-center text-center gap-6">
        <span className="text-xs font-medium bg-green-50 text-green-700 border border-green-200 px-3 py-1 rounded-full">
          🇧🇩 বাংলাদেশ সরকারের ডিজিটাল নাগরিক সেবা
        </span>

        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 leading-tight max-w-3xl">
          নাগরিক ও সরকারের মধ্যে{" "}
          <span className="text-green-600">সেতুবন্ধন</span>
        </h1>

        <p className="text-gray-500 text-lg max-w-xl leading-relaxed">
          রাস্তার সমস্যা, বিদ্যুৎ বিভ্রাট, অপরাধ বা যেকোনো নাগরিক সমস্যা সরাসরি
          কর্তৃপক্ষের কাছে পৌঁছে দিন। স্বচ্ছতা ও জবাবদিহিতা নিশ্চিত করুন।
        </p>

        <div className="flex flex-col sm:flex-row gap-3 mt-2">
          <Link href="/register">
            <Button className="h-12 px-8 bg-green-600 hover:bg-green-700 text-white text-sm font-medium">
              এখনই শুরু করুন
            </Button>
          </Link>
          <Link href="/chatbot">
            <Button
              variant="outline"
              className="h-12 px-8 text-sm font-medium text-green-600 border-green-300 hover:bg-green-50 gap-2"
            >
              🤖 AI সহায়তা নিন
            </Button>
          </Link>
          <Link href="/public-stats">
            <Button
              variant="outline"
              className="h-12 px-8 text-sm font-medium text-gray-700"
            >
              পরিসংখ্যান দেখুন
            </Button>
          </Link>
        </div>
      </section>

      {/* AI Chatbot Banner */}
      <section className="max-w-6xl mx-auto px-6 pb-10">
        <Link href="/chatbot">
          <div className="bg-gradient-to-r from-green-600 to-green-500 rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-4 hover:shadow-lg transition-shadow cursor-pointer">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-white/20 flex items-center justify-center shrink-0">
                <span className="text-3xl">🤖</span>
              </div>
              <div className="text-white">
                <h3 className="font-bold text-lg">CGCP AI সহায়ক</h3>
                <p className="text-green-100 text-sm mt-0.5">
                  আইন, স্বাস্থ্য, কৃষি ও শিক্ষা বিষয়ে যেকোনো প্রশ্ন করুন —
                  বিনামূল্যে, লগইন ছাড়াই
                </p>
              </div>
            </div>
            <div className="shrink-0">
              <div className="bg-white text-green-600 font-semibold text-sm px-5 py-2.5 rounded-xl hover:bg-green-50 transition-colors">
                এখনই জিজ্ঞেস করুন →
              </div>
            </div>
          </div>
        </Link>
      </section>

      {/* Stats Bar */}
      <section className="bg-green-600 py-10">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { label: "মোট রিপোর্ট", value: "১২,৪৩০+" },
            { label: "সমাধান হয়েছে", value: "৮,৯২০+" },
            { label: "নিবন্ধিত নাগরিক", value: "৫০,০০০+" },
            { label: "সমাধানের হার", value: "৭২%" },
          ].map((stat) => (
            <div key={stat.label}>
              <p className="text-3xl font-bold text-white">{stat.value}</p>
              <p className="text-green-100 text-sm mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="max-w-6xl mx-auto px-6 py-20">
        <h2 className="text-2xl font-bold text-gray-900 text-center mb-12">
          কেন CGCP ব্যবহার করবেন?
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: "📍",
              title: "সমস্যা রিপোর্ট করুন",
              desc: "ছবি ও ভিডিওসহ যেকোনো নাগরিক সমস্যা সরাসরি সংশ্লিষ্ট বিভাগে পাঠান।",
            },
            {
              icon: "🤖",
              title: "AI যাচাইকরণ",
              desc: "কৃত্রিম বুদ্ধিমত্তা দিয়ে রিপোর্ট যাচাই করা হয়, যা প্রতারণামূলক রিপোর্ট ঠেকায়।",
            },
            {
              icon: "📊",
              title: "স্বচ্ছ পরিসংখ্যান",
              desc: "কতটি সমস্যা সমাধান হয়েছে তা সবাই দেখতে পারে — জবাবদিহিতা নিশ্চিত।",
            },
            {
              icon: "💬",
              title: "AI চ্যাটবট",
              desc: "আইন, স্বাস্থ্য, কৃষি ও শিক্ষা বিষয়ে যেকোনো প্রশ্নের উত্তর পান।",
            },
            {
              icon: "🏥",
              title: "জরুরি সেবা",
              desc: "কাছের হাসপাতাল, ফায়ার সার্ভিস ও পুলিশ স্টেশন খুঁজে পান সহজেই।",
            },
            {
              icon: "🔔",
              title: "রিয়েল-টাইম আপডেট",
              desc: "আপনার রিপোর্টের অগ্রগতি সম্পর্কে তাৎক্ষণিক বিজ্ঞপ্তি পান।",
            },
          ].map((f) => (
            <div
              key={f.title}
              className="p-6 rounded-xl border border-gray-100 hover:border-green-200 hover:shadow-sm transition-all"
            >
              <div className="text-3xl mb-4">{f.icon}</div>
              <h3 className="font-semibold text-gray-800 mb-2">{f.title}</h3>
              <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-gray-50 border-t border-gray-100 py-16 text-center">
        <div className="max-w-xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-gray-900 mb-3">আজই যোগ দিন</h2>
          <p className="text-gray-500 text-sm mb-6">
            লক্ষ লক্ষ নাগরিকের সাথে একটি উন্নত বাংলাদেশ গড়ুন
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link href="/register">
              <Button className="h-12 px-10 bg-green-600 hover:bg-green-700 text-white text-sm font-medium">
                বিনামূল্যে নিবন্ধন করুন
              </Button>
            </Link>
            <Link href="/chatbot">
              <Button
                variant="outline"
                className="h-12 px-10 text-sm font-medium text-green-600 border-green-300 hover:bg-green-50"
              >
                🤖 AI সহায়তা
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-6 text-center text-xs text-gray-400">
        © ২০২৪ CGCP — নাগরিক সরকার সংযোগ প্ল্যাটফর্ম | বাংলাদেশ সরকার
      </footer>
    </main>
  );
}
