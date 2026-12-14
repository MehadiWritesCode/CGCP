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

import { useFormContext } from "react-hook-form";
import { divisions } from "@/data/location";
import { useLocationDropdowns } from "../../hooks/useLocationDropdown";
import { Field, FormSelect } from "@/components/ui/shared/ProfileForm";
import { Input } from "@/components/ui/input";
import { useLocale, useT } from "@/lib/i18n/client";

interface AddressFieldsProps {
  required?: boolean;
  initialDivision?: string | null;
  initialDistrict?: string | null;
  initialUpazila?: string | null;
}

export function AddressFields({
  required = false,
  initialDivision,
  initialDistrict,
  initialUpazila,
}: AddressFieldsProps) {
  const t = useT();
  const isEn = useLocale() === "en";
  const {
    register,
    formState: { errors },
  } = useFormContext();

  const { filteredDistricts, filteredUpazilas, filteredUnions } =
    useLocationDropdowns({
      initialDivision: initialDivision ?? undefined,
      initialDistrict: initialDistrict ?? undefined,
      initialUpazila: initialUpazila ?? undefined,
    });

  return (
    <>
      <Field
        label={t("rn.division")}
        required={required}
        error={errors.division?.message as string}
      >
        <FormSelect
          placeholder={t("rn.divisionPh")}
          error={!!errors.division}
          {...register("division")}
        >
          {divisions.map((d) => (
            <option key={d.id} value={d.bn_name}>
              {isEn ? d.name : d.bn_name}
            </option>
          ))}
        </FormSelect>
      </Field>

      <Field
        label={t("rn.district")}
        required={required}
        error={errors.district?.message as string}
      >
        <FormSelect
          placeholder={
            filteredDistricts.length === 0
              ? t("pf.selectDivisionFirst")
              : t("rn.districtPh")
          }
          disabled={filteredDistricts.length === 0}
          error={!!errors.district}
          {...register("district")}
        >
          {filteredDistricts.map((d) => (
            <option key={d.id} value={d.bn_name}>
              {isEn ? d.name : d.bn_name}
            </option>
          ))}
        </FormSelect>
      </Field>

      <Field
        label={t("rn.upazila")}
        required={required}
        error={errors.upazila?.message as string}
      >
        <FormSelect
          placeholder={
            filteredUpazilas.length === 0
              ? t("pf.selectDistrictFirst")
              : t("rn.upazilaPh")
          }
          disabled={filteredUpazilas.length === 0}
          error={!!errors.upazila}
          {...register("upazila")}
        >
          {filteredUpazilas.map((u) => (
            <option key={u.id} value={u.bn_name}>
              {isEn ? u.name : u.bn_name}
            </option>
          ))}
        </FormSelect>
      </Field>

      <Field
        label={t("rn.union")}
        required={required}
        error={errors.union_or_ward?.message as string}
      >
        <FormSelect
          placeholder={
            filteredUnions.length === 0
              ? t("pf.selectUpazilaFirst")
              : t("rn.unionPh")
          }
          disabled={filteredUnions.length === 0}
          error={!!errors.union_or_ward}
          {...register("union_or_ward")}
        >
          {filteredUnions.map((u) => (
            <option key={u.id} value={u.bn_name}>
              {isEn ? u.name : u.bn_name}
            </option>
          ))}
        </FormSelect>
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label={t("pf.village")}>
          <Input
            placeholder={t("pf.villagePh")}
            className="h-11 rounded-xl border border-gray-200 focus-visible:ring-green-500"
            {...register("village_or_area")}
          />
        </Field>
        <Field label={t("pf.road")}>
          <Input
            placeholder={t("pf.roadPh")}
            className="h-11 rounded-xl border border-gray-200 focus-visible:ring-green-500"
            {...register("road_or_house")}
          />
        </Field>
      </div>

      <Field
        label={t("pf.postal")}
        error={errors.postal_code?.message as string}
      >
        <Input
          className={`h-11 rounded-xl border w-40 focus-visible:ring-green-500
            ${errors.postal_code ? "border-red-300 bg-red-50" : "border-gray-200"}
          `}
          maxLength={4}
          placeholder={t("pf.postalPh")}
          {...register("postal_code")}
        />
      </Field>
    </>
  );
}
