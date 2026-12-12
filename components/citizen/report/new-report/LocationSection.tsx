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

import { useState } from "react";
import { useFormContext } from "react-hook-form";
import { toast } from "sonner";
import { MapPin, Loader2, CheckCircle2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { divisions } from "@/data/location";
import { useLocationDropdowns } from "@/components/citizen/hooks/useLocationDropdown";
import { Section } from "./ui/Section";
import { Field } from "./ui/Field";
import { Select } from "./ui/Select";
import { SearchableSelect } from "./ui/SearchableSelect";
import type { ProfileLocation } from "@/lib/queries/citizen/profile";
import type { ReportFormData } from "@/lib/schemas/citizen/reportSchema";

interface LocationSectionProps {
  profileLocation: ProfileLocation | null;
  gpsLocation: { lat: number; lng: number } | null;
  onGpsLocation: (loc: { lat: number; lng: number }) => void;
}

export function LocationSection({
  profileLocation,
  gpsLocation,
  onGpsLocation,
}: LocationSectionProps) {
  const [locating, setLocating] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const {
    register,
    setValue,
    watch,
    formState: { errors },
  } = useFormContext<ReportFormData>();

  const {
    filteredDistricts,
    filteredUpazilas,
    filteredUnions,
    hydrateFromLocation,
  } = useLocationDropdowns();

  function applyProfileLocation() {
    if (!profileLocation) return;
    setValue("division", profileLocation.division ?? "");
    setValue("district", profileLocation.district ?? "");
    setValue("upazila", profileLocation.upazila ?? "");
    setValue("union_or_ward", profileLocation.union_or_ward ?? "");
    hydrateFromLocation({
      division: profileLocation.division,
      district: profileLocation.district,
      upazila: profileLocation.upazila,
    });
    toast.success("প্রোফাইলের ঠিকানা যোগ করা হয়েছে");
  }

  function getGpsLocation() {
    if (!navigator.geolocation) {
      toast.error("আপনার ডিভাইসে GPS সাপোর্ট নেই");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onGpsLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        toast.success("GPS অবস্থান পাওয়া গেছে");
        setPermissionDenied(false);
        setLocating(false);
      },
      (err) => {
        if (err.code === 1) {
          setPermissionDenied(true);
          toast.error(
            "অবস্থানের অনুমতি দেননি। ব্রাউজারের ঠিকানা বার-এর 🔒 আইকনে ক্লিক করে Location 'Allow' করুন, তারপর আবার চেষ্টা করুন। অথবা নিচে ম্যানুয়ালি ঠিকানা লিখুন।",
          );
        } else {
          const msg =
            err.code === 2
              ? "অবস্থান নির্ণয় করা যায়নি"
              : "অবস্থান নিতে অনেক সময় লাগছে";
          toast.error(msg);
        }
        setLocating(false);
      },
      { timeout: 10000 },
    );
  }

  const districtOptions = filteredDistricts.map((d) => ({
    value: d.bn_name,
    label: d.bn_name,
    labelEn: d.name,
  }));

  const upazilaOptions = filteredUpazilas.map((u) => ({
    value: u.bn_name,
    label: u.bn_name,
    labelEn: u.name,
  }));

  const unionOptions = filteredUnions.map((u) => ({
    value: u.bn_name,
    label: u.bn_name,
    labelEn: u.name,
  }));

  return (
    <Section
      title="অবস্থান"
      action={
        profileLocation ? (
          <button
            type="button"
            onClick={applyProfileLocation}
            className="text-[12px] text-green-600 hover:text-green-700 font-semibold flex items-center gap-1"
          >
            প্রোফাইলের ঠিকানা ব্যবহার করুন
          </button>
        ) : undefined
      }
    >
      {/* GPS button */}
      <button
        type="button"
        onClick={getGpsLocation}
        disabled={locating}
        className={`w-full h-11 rounded-xl border-2 text-sm font-medium flex items-center justify-center gap-2 transition-all
          ${
            gpsLocation
              ? "border-green-400 bg-green-50 text-green-700"
              : "border-gray-200 bg-white text-gray-600 hover:border-green-300 hover:bg-green-50"
          }
          disabled:opacity-60 disabled:cursor-not-allowed
        `}
      >
        {locating ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : gpsLocation ? (
          <CheckCircle2 className="w-4 h-4 text-green-500" />
        ) : (
          <MapPin className="w-4 h-4" />
        )}
        {locating
          ? "অবস্থান খোঁজা হচ্ছে..."
          : gpsLocation
            ? `${gpsLocation.lat.toFixed(5)}, ${gpsLocation.lng.toFixed(5)}`
            : "GPS অবস্থান নিন (ঐচ্ছিক)"}
      </button>

      {permissionDenied && !gpsLocation && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800 leading-relaxed">
          <p className="font-semibold">অবস্থানের অনুমতি দেননি</p>
          <p className="mt-0.5 text-amber-700">
            ব্রাউজারের ঠিকানা বার-এর 🔒 আইকনে ক্লিক করে Location{" "}
            <span className="font-medium">&quot;Allow&quot;</span> করুন, তারপর
            আবার চেষ্টা করুন। অথবা নিচে ম্যানুয়ালি ঠিকানা লিখুন।
          </p>
        </div>
      )}

      <Field label="বিভাগ" required error={errors.division?.message}>
        <Select
          placeholder="বিভাগ নির্বাচন করুন"
          error={!!errors.division}
          {...register("division")}
        >
          {divisions.map((d) => (
            <option key={d.id} value={d.bn_name}>
              {d.bn_name}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="জেলা" required error={errors.district?.message}>
        <SearchableSelect
          options={districtOptions}
          value={watch("district")}
          onChange={(val) =>
            setValue("district", val, { shouldValidate: true })
          }
          placeholder="জেলা নির্বাচন করুন"
          disabled={filteredDistricts.length === 0}
          error={!!errors.district}
        />
      </Field>

      <Field label="উপজেলা" required error={errors.upazila?.message}>
        <SearchableSelect
          options={upazilaOptions}
          value={watch("upazila")}
          onChange={(val) => setValue("upazila", val, { shouldValidate: true })}
          placeholder="উপজেলা নির্বাচন করুন"
          disabled={filteredUpazilas.length === 0}
          error={!!errors.upazila}
        />
      </Field>

      <Field
        label="ইউনিয়ন / ওয়ার্ড"
        required
        error={errors.union_or_ward?.message}
      >
        <SearchableSelect
          options={unionOptions}
          value={watch("union_or_ward")}
          onChange={(val) =>
            setValue("union_or_ward", val, { shouldValidate: true })
          }
          placeholder="ইউনিয়ন / ওয়ার্ড নির্বাচন করুন"
          disabled={filteredUnions.length === 0}
          error={!!errors.union_or_ward}
        />
      </Field>

      <Field label="বিস্তারিত ঠিকানা" required error={errors.address?.message}>
        <Input
          placeholder="রাস্তা বা নিকটবর্তী স্থান"
          className={`h-11 rounded-xl border transition-all focus-visible:ring-green-500
            ${errors.address ? "border-red-300 bg-red-50" : "border-gray-200"}
          `}
          {...register("address")}
        />
      </Field>
    </Section>
  );
}
