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

import Navbar from "@/components/layout/Navbar";
import HeroSection from "@/components/layout/HeroSection";
import QuickAccess from "@/components/layout/QuickAccess";
import StatsSection from "@/components/layout/StatsSection";
import FeaturesSection from "@/components/layout/FeaturesSection";
import CTASection from "@/components/layout/CTASection";
import Footer from "@/components/layout/Footer";

export const revalidate = 300;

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
