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

import { useEffect, useState } from "react";
import { useFormContext } from "react-hook-form";
import {
  divisions,
  districts,
  upazilas,
  unions,
  type District,
  type Upazila,
  type Union,
} from "@/data/location";

interface UseLocationDropdownsOptions {
  /** Pre-populate dropdowns when editing an existing profile */
  initialDivision?: string | null;
  initialDistrict?: string | null;
  initialUpazila?: string | null;
}

export function useLocationDropdowns({
  initialDivision,
  initialDistrict,
  initialUpazila,
}: UseLocationDropdownsOptions = {}) {
  const { watch, setValue } = useFormContext();

  const selectedDivision = watch("division");
  const selectedDistrict = watch("district");
  const selectedUpazila = watch("upazila");

  const [filteredDistricts, setFilteredDistricts] = useState<District[]>([]);
  const [filteredUpazilas, setFilteredUpazilas] = useState<Upazila[]>([]);
  const [filteredUnions, setFilteredUnions] = useState<Union[]>([]);

  // Pre-populate on edit (profile page)
  useEffect(() => {
    if (!initialDivision) return;
    const div = divisions.find((d) => d.bn_name === initialDivision);
    if (!div) return;

    const dists = districts.filter((d) => d.division_id === div.id);
    setFilteredDistricts(dists);

    if (initialDistrict) {
      const dist = dists.find((d) => d.bn_name === initialDistrict);
      if (!dist) return;
      const upaz = upazilas.filter((u) => u.district_id === dist.id);
      setFilteredUpazilas(upaz);

      if (initialUpazila) {
        const upazItem = upaz.find((u) => u.bn_name === initialUpazila);
        if (upazItem) {
          setFilteredUnions(
            unions.filter((u) => u.upazilla_id === upazItem.id),
          );
        }
      }
    }
    // intentionally only runs once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Division change → reset district, upazila, union
  useEffect(() => {
    if (!selectedDivision) return;
    const div = divisions.find((d) => d.bn_name === selectedDivision);
    if (!div) return;
    setFilteredDistricts(districts.filter((d) => d.division_id === div.id));
    setFilteredUpazilas([]);
    setFilteredUnions([]);
    setValue("district", "");
    setValue("upazila", "");
    setValue("union_or_ward", "");
  }, [selectedDivision, setValue]);

  // District change → reset upazila, union
  useEffect(() => {
    if (!selectedDistrict) return;
    const dist = districts.find((d) => d.bn_name === selectedDistrict);
    if (!dist) return;
    setFilteredUpazilas(upazilas.filter((u) => u.district_id === dist.id));
    setFilteredUnions([]);
    setValue("upazila", "");
    setValue("union_or_ward", "");
  }, [selectedDistrict, setValue]);

  // Upazila change → reset union
  useEffect(() => {
    if (!selectedUpazila) return;
    const upaz = upazilas.find((u) => u.bn_name === selectedUpazila);
    if (!upaz) return;
    setFilteredUnions(unions.filter((u) => u.upazilla_id === upaz.id));
    setValue("union_or_ward", "");
  }, [selectedUpazila, setValue]);

  function hydrateFromLocation(loc: {
    division?: string | null;
    district?: string | null;
    upazila?: string | null;
  }) {
    const div = divisions.find((d) => d.bn_name === loc.division);
    if (!div) return;
    const dists = districts.filter((d) => d.division_id === div.id);
    setFilteredDistricts(dists);

    const dist = dists.find((d) => d.bn_name === loc.district);
    if (!dist) return;
    const upazs = upazilas.filter((u) => u.district_id === dist.id);
    setFilteredUpazilas(upazs);

    const upaz = upazs.find((u) => u.bn_name === loc.upazila);
    if (!upaz) return;
    setFilteredUnions(unions.filter((u) => u.upazilla_id === upaz.id));
  }

  return {
    filteredDistricts,
    filteredUpazilas,
    filteredUnions,
    hydrateFromLocation,
  };
}
