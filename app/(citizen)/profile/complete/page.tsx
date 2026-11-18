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

import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";
import Image from "next/image";
import { ProfileCompleteForm } from "@/components/citizen/profile/ProfileCompleteForm";
import { getMyProfile } from "@/lib/queries/citizen/profile";
import { createClient } from "@/lib/supabase/server";

async function handleLogout() {
  "use server";
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export default async function ProfileCompletePage() {
  const profile = await getMyProfile();

  if (!profile) redirect("/login");
  if (profile.is_profile_complete) redirect("/dashboard");

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Header/Navbar */}
      <nav className="bg-white border-b border-gray-100 px-4 md:px-6 py-3 md:py-4 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 md:gap-3">
            {/* Responsive Logo */}
            <div className="w-8 h-8 md:w-10 md:h-10 rounded-md overflow-hidden shrink-0">
              <Image
                src="/logo.png"
                alt="CGCP Logo"
                width={40}
                height={40}
                className="w-full h-full object-cover"
              />
            </div>
            <span className="font-semibold text-gray-800 text-sm md:text-base">
              CGCP
            </span>
          </div>

          {/* Responsive Logout Button */}
          <form action={handleLogout}>
            <button
              type="submit"
              className="flex items-center gap-1.5 text-xs md:text-sm text-gray-500 hover:text-red-500 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">লগআউট</span>
            </button>
          </form>
        </div>
      </nav>

      {/* Progress Bar */}
      <div className="h-1 bg-gray-100">
        <div className="h-full bg-green-500 w-2/3" />
      </div>

      {/* Main Content */}
      <main
        className="flex-1 px-4 md:px-6 py-5 md:py-8 w-full"
        style={{ paddingBottom: "calc(56px + 1.25rem)" }}
      >
        <div className="max-w-2xl mx-auto">
          {/* Header Section */}
          <div className="mb-6 md:mb-8 text-center">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
              প্রোফাইল সম্পন্ন করুন
            </h1>
            <p className="text-sm md:text-base text-gray-600">
              সেবা পেতে নিচের তথ্যগুলো পূরণ করুন
            </p>
          </div>

          {/* Form Card */}
          <div className="bg-white md:rounded-2xl md:border md:border-gray-100 md:shadow-sm -mx-4 md:mx-0 px-4 md:px-6 py-6 md:py-8">
            <ProfileCompleteForm />
          </div>

          {/* Info Text - Trust/Security Message */}
          <div className="mt-6 md:mt-8 text-center">
            <p className="text-xs md:text-sm text-gray-500">
              আপনার তথ্য সম্পূর্ণ নিরাপদ এবং গোপনীয় রাখা হবে
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
