"use client";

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

import { ProfileData } from "@/lib/queries/citizen/profile";

interface InfoItemProps {
  label: string;
  value: string | null | undefined;
}

function InfoItem({ label, value }: InfoItemProps) {
  if (!value) return null;

  return (
    <div className="flex justify-between items-center py-2.5 border-b border-gray-100 last:border-b-0">
      <span className="text-sm text-gray-600 font-medium">{label}</span>
      <span className="text-sm text-gray-900 font-semibold text-right">
        {value}
      </span>
    </div>
  );
}

interface SectionProps {
  title: string;
  children: React.ReactNode;
}

function InfoSection({ title, children }: SectionProps) {
  return (
    <div className="bg-white md:rounded-xl md:border md:border-gray-100 p-4 md:p-5 space-y-1">
      <h3 className="font-bold text-gray-900 text-sm md:text-base mb-3">
        {title}
      </h3>
      {children}
    </div>
  );
}

export function ProfileInfoDisplay({ profile }: { profile: ProfileData }) {
  const genderLabel =
    {
      male: "পুরুষ",
      female: "মহিলা",
      other: "অন্যান্য",
    }[profile.gender as string] || profile.gender;

  const hasPersonalInfo =
    profile.date_of_birth || genderLabel || profile.national_id;
  const hasContactInfo = profile.phone;
  const hasAddressInfo =
    profile.division ||
    profile.district ||
    profile.upazila ||
    profile.union_or_ward ||
    profile.village_or_area ||
    profile.road_or_house ||
    profile.postal_code;

  return (
    <div className="space-y-3">
      {/* Personal Information */}
      {hasPersonalInfo && (
        <InfoSection title="ব্যক্তিগত তথ্য">
          <InfoItem label="লিঙ্গ" value={genderLabel} />
          <InfoItem label="জন্ম তারিখ" value={profile.date_of_birth} />
          <InfoItem label="NID নম্বর" value={profile.national_id} />
        </InfoSection>
      )}

      {/* Contact Information */}
      {hasContactInfo && (
        <InfoSection title="যোগাযোগ তথ্য">
          <InfoItem label="মোবাইল নম্বর" value={profile.phone} />
        </InfoSection>
      )}

      {/* Address Information */}
      {hasAddressInfo && (
        <InfoSection title="ঠিকানা">
          <InfoItem label="বিভাগ" value={profile.division} />
          <InfoItem label="জেলা" value={profile.district} />
          <InfoItem label="উপজেলা" value={profile.upazila} />
          <InfoItem label="ইউনিয়ন/ওয়ার্ড" value={profile.union_or_ward} />
          <InfoItem label="গ্রাম/এলাকা" value={profile.village_or_area} />
          <InfoItem label="রাস্তা/বাড়ি নম্বর" value={profile.road_or_house} />
          <InfoItem label="পোস্টাল কোড" value={profile.postal_code} />
        </InfoSection>
      )}

      {/* Empty State */}
      {!hasPersonalInfo && !hasContactInfo && !hasAddressInfo && (
        <div className="bg-gray-50 md:rounded-xl border border-dashed border-gray-300 p-5 md:p-6 text-center">
          <p className="text-sm text-gray-500">তথ্য এখনও যোগ করা হয়নি</p>
        </div>
      )}
    </div>
  );
}
