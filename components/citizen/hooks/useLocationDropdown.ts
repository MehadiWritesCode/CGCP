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

import { useCallback, useEffect, useRef, useState } from "react";
import { useFormContext } from "react-hook-form";
import {
  divisions,
  districts,
  upazilas,
  loadUnions,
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

  // Guards against out-of-order responses when the user changes upazila quickly
  const unionReqRef = useRef(0);

  const clearUnions = useCallback(() => {
    unionReqRef.current++;
    setFilteredUnions([]);
  }, []);

  const fetchUnions = useCallback((upazilaId: string) => {
    const req = ++unionReqRef.current;
    loadUnions(upazilaId)
      .then((list) => {
        if (req === unionReqRef.current) setFilteredUnions(list);
      })
      .catch(() => {
        if (req === unionReqRef.current) setFilteredUnions([]);
      });
  }, []);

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
        if (upazItem) fetchUnions(upazItem.id);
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
    clearUnions();
    setValue("district", "");
    setValue("upazila", "");
    setValue("union_or_ward", "");
  }, [selectedDivision, setValue, clearUnions]);

  // District change → reset upazila, union
  useEffect(() => {
    if (!selectedDistrict) return;
    const dist = districts.find((d) => d.bn_name === selectedDistrict);
    if (!dist) return;
    setFilteredUpazilas(upazilas.filter((u) => u.district_id === dist.id));
    clearUnions();
    setValue("upazila", "");
    setValue("union_or_ward", "");
  }, [selectedDistrict, setValue, clearUnions]);

  // Upazila change → reset union
  useEffect(() => {
    if (!selectedUpazila) return;
    const upaz = upazilas.find((u) => u.bn_name === selectedUpazila);
    if (!upaz) return;
    fetchUnions(upaz.id);
    setValue("union_or_ward", "");
  }, [selectedUpazila, setValue, fetchUnions]);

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
    fetchUnions(upaz.id);
  }

  return {
    filteredDistricts,
    filteredUpazilas,
    filteredUnions,
    hydrateFromLocation,
  };
}
