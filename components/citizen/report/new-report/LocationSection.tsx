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
import { useLocale, useT } from "@/lib/i18n/client";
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
  const t = useT();
  const isEn = useLocale() === "en";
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
    toast.success(t("rn.profileAddrAdded"));
  }

  function getGpsLocation() {
    if (!navigator.geolocation) {
      toast.error(t("rn.gpsUnsupported"));
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onGpsLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        toast.success(t("rn.gpsFound"));
        setPermissionDenied(false);
        setLocating(false);
      },
      (err) => {
        if (err.code === 1) {
          setPermissionDenied(true);
          toast.error(t("rn.gpsDeniedToast"));
        } else {
          const msg =
            err.code === 2
              ? t("rn.gpsUnavailable")
              : t("rn.gpsTimeout");
          toast.error(msg);
        }
        setLocating(false);
      },
      { timeout: 10000 },
    );
  }

  const districtOptions = filteredDistricts.map((d) => ({
    value: d.bn_name,
    label: isEn ? d.name : d.bn_name,
    labelEn: isEn ? d.bn_name : d.name,
  }));

  const upazilaOptions = filteredUpazilas.map((u) => ({
    value: u.bn_name,
    label: isEn ? u.name : u.bn_name,
    labelEn: isEn ? u.bn_name : u.name,
  }));

  const unionOptions = filteredUnions.map((u) => ({
    value: u.bn_name,
    label: isEn ? u.name : u.bn_name,
    labelEn: isEn ? u.bn_name : u.name,
  }));

  return (
    <Section
      title={t("rn.location")}
      action={
        profileLocation ? (
          <button
            type="button"
            onClick={applyProfileLocation}
            className="text-[12px] text-green-600 hover:text-green-700 font-semibold flex items-center gap-1"
          >
            {t("rn.useProfileAddr")}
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
          ? t("rn.gpsLocating")
          : gpsLocation
            ? `${gpsLocation.lat.toFixed(5)}, ${gpsLocation.lng.toFixed(5)}`
            : t("rn.gpsGet")}
      </button>

      {permissionDenied && !gpsLocation && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2.5 text-xs text-amber-800 leading-relaxed">
          <p className="font-semibold">{t("rn.gpsDeniedTitle")}</p>
          <p className="mt-0.5 text-amber-700">{t("rn.gpsDeniedHelp")}</p>
        </div>
      )}

      <Field label={t("rn.division")} required error={errors.division?.message}>
        <Select
          placeholder={t("rn.divisionPh")}
          error={!!errors.division}
          {...register("division")}
        >
          {divisions.map((d) => (
            <option key={d.id} value={d.bn_name}>
              {isEn ? d.name : d.bn_name}
            </option>
          ))}
        </Select>
      </Field>

      <Field label={t("rn.district")} required error={errors.district?.message}>
        <SearchableSelect
          options={districtOptions}
          value={watch("district")}
          onChange={(val) =>
            setValue("district", val, { shouldValidate: true })
          }
          placeholder={t("rn.districtPh")}
          disabled={filteredDistricts.length === 0}
          error={!!errors.district}
        />
      </Field>

      <Field label={t("rn.upazila")} required error={errors.upazila?.message}>
        <SearchableSelect
          options={upazilaOptions}
          value={watch("upazila")}
          onChange={(val) => setValue("upazila", val, { shouldValidate: true })}
          placeholder={t("rn.upazilaPh")}
          disabled={filteredUpazilas.length === 0}
          error={!!errors.upazila}
        />
      </Field>

      <Field
        label={t("rn.union")}
        required
        error={errors.union_or_ward?.message}
      >
        <SearchableSelect
          options={unionOptions}
          value={watch("union_or_ward")}
          onChange={(val) =>
            setValue("union_or_ward", val, { shouldValidate: true })
          }
          placeholder={t("rn.unionPh")}
          disabled={filteredUnions.length === 0}
          error={!!errors.union_or_ward}
        />
      </Field>

      <Field label={t("rn.address")} required error={errors.address?.message}>
        <Input
          placeholder={t("rn.addressPh")}
          className={`h-11 rounded-xl border transition-all focus-visible:ring-green-500
            ${errors.address ? "border-red-300 bg-red-50" : "border-gray-200"}
          `}
          {...register("address")}
        />
      </Field>
    </Section>
  );
}
