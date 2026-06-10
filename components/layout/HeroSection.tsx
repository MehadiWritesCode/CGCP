import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ArrowRight, Bot } from "lucide-react";

export default function HeroSection() {
  return (
    <section className="bg-white border-b border-gray-100">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-12 sm:py-20">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 bg-green-50 text-green-700 border border-green-200 text-xs font-medium px-3 py-1.5 rounded-full mb-5">
            <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse inline-block shrink-0" />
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
  );
}
