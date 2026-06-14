import Navbar from "@/components/layout/Navbar";
import HeroSection from "@/components/layout/HeroSection";
import QuickAccess from "@/components/layout/QuickAccess";
import StatsSection from "@/components/layout/StatsSection";
import FeaturesSection from "@/components/layout/FeaturesSection";
import CTASection from "@/components/layout/CTASection";
import Footer from "@/components/layout/Footer";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[#f8faf8]">
      <Navbar />
      <div className="h-14" />
      <HeroSection />
      <QuickAccess />
      <StatsSection />
      <FeaturesSection />
      <CTASection />
      <Footer />
    </main>
  );
}
