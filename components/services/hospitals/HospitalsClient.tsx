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

import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import {
  getHospitalsPage,
  type GetHospitalsPageResponse,
  type HospitalQueryParams,
  type HospitalResult,
} from "@/app/services/hospitals/actions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useLocale, useT } from "@/lib/i18n/client";
import { localizeDigits } from "@/lib/i18n/translate";
import { localizeLocation } from "@/lib/i18n/location";
import EmergencyFloatingButton from "@/components/services/hospitals/EmergencyFloatingButton";
import {
  formatDistance,
  shareHospital,
  toggleFavorite,
  getFavorites,
  SPECIALTIES,
  matchesSpecialty,
} from "@/components/services/hospitals/hospitalUtils";

import {
  Search,
  Phone,
  MapPin,
  AlertCircle,
  Loader2,
  BedDouble,
  Navigation,
  Share2,
  GitCompare,
  X,
  SlidersHorizontal,
  Heart,
} from "lucide-react";

import dynamic from "next/dynamic";

function ReviewsLoading() {
  const t = useT();
  return <p className="text-sm text-gray-500">{t("hosp.reviewsLoading")}</p>;
}

const HospitalReviews = dynamic(
  () => import("@/components/services/hospitals/HospitalReview"),
  {
    loading: () => <ReviewsLoading />,
  },
);

const HospitalCompareModal = dynamic(
  () => import("@/components/services/hospitals/HospitalCompareModal"),
);

type Hospital = HospitalResult;
type QueryParams = Omit<HospitalQueryParams, "page">;

interface ParamInput {
  search: string;
  emergencyOnly: boolean;
  nearbyActive: boolean;
  lat: number | null;
  lng: number | null;
  favoritesOnly: boolean;
  favKey: string;
}

function makeParams(a: ParamInput): QueryParams {
  return {
    search: a.search,
    emergencyOnly: a.emergencyOnly,
    nearbyOnly: a.nearbyActive,
    userLocation:
      a.nearbyActive && a.lat !== null && a.lng !== null
        ? { lat: a.lat, lng: a.lng }
        : null,
    favoritesOnly: a.favoritesOnly && !a.nearbyActive,
    favorites: a.favoritesOnly && a.favKey ? a.favKey.split(",") : undefined,
  };
}

const DEFAULT_KEY = JSON.stringify(
  makeParams({
    search: "",
    emergencyOnly: false,
    nearbyActive: false,
    lat: null,
    lng: null,
    favoritesOnly: false,
    favKey: "",
  }),
);

export default function HospitalsClient({
  initialData,
}: {
  initialData: GetHospitalsPageResponse | null;
}) {
  const t = useT();
  const locale = useLocale();
  const n = (v: number) => localizeDigits(v, locale);

  const [hospitals, setHospitals] = useState<Hospital[]>(
    initialData?.data ?? [],
  );
  const [loading, setLoading] = useState(initialData === null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [totalCount, setTotalCount] = useState(initialData?.total ?? 0);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMore, setHasMore] = useState(initialData?.hasMore ?? false);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [emergencyOnly, setEmergencyOnly] = useState(false);
  const [nearbyOnly, setNearbyOnly] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(
    null,
  );
  const [showSpecialtyPanel, setShowSpecialtyPanel] = useState(false);

  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  const [favorites, setFavorites] = useState<string[]>([]);

  const [compareList, setCompareList] = useState<Hospital[]>([]);
  const [showCompare, setShowCompare] = useState(false);

  const [shareToast, setShareToast] = useState<string | null>(null);

  const observerTarget = useRef<HTMLDivElement>(null);
  const requestId = useRef(0);
  const fetchedKeyRef = useRef<string | null>(initialData ? DEFAULT_KEY : null);

  useEffect(() => {
    setFavorites(getFavorites());
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search.trim()), 400);
    return () => clearTimeout(timer);
  }, [search]);

  const favKey = favoritesOnly ? favorites.join(",") : "";
  const nearbyActive = nearbyOnly && userLocation !== null;
  const lat = userLocation?.lat ?? null;
  const lng = userLocation?.lng ?? null;

  const queryParams = useMemo(
    () =>
      makeParams({
        search: debouncedSearch,
        emergencyOnly,
        nearbyActive,
        lat,
        lng,
        favoritesOnly,
        favKey,
      }),
    [
      debouncedSearch,
      emergencyOnly,
      nearbyActive,
      lat,
      lng,
      favoritesOnly,
      favKey,
    ],
  );
  const queryKey = useMemo(() => JSON.stringify(queryParams), [queryParams]);

  const runQuery = useCallback(
    async (page: number) => {
      const id = ++requestId.current;
      if (page === 0) setLoading(true);
      else setIsLoadingMore(true);

      try {
        const result = await getHospitalsPage({ ...queryParams, page });
        if (id !== requestId.current) return;

        setHospitals((prev) =>
          page === 0 ? result.data : [...prev, ...result.data],
        );
        setHasMore(result.hasMore);
        if (page === 0) setTotalCount(result.total ?? 0);
        setCurrentPage(page);
      } catch (error) {
        if (id === requestId.current) {
          console.error("Error fetching hospitals:", error);
        }
      } finally {
        if (id === requestId.current) {
          setLoading(false);
          setIsLoadingMore(false);
        }
      }
    },
    [queryParams],
  );

  useEffect(() => {
    if (fetchedKeyRef.current === queryKey) return;
    fetchedKeyRef.current = queryKey;
    runQuery(0);
  }, [queryKey, runQuery]);

  const loadMore = useCallback(() => {
    if (!hasMore || loading || isLoadingMore) return;
    runQuery(currentPage + 1);
  }, [hasMore, loading, isLoadingMore, currentPage, runQuery]);

  useEffect(() => {
    const el = observerTarget.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) loadMore();
      },
      { rootMargin: "200px" },
    );
    observer.observe(el);

    return () => observer.disconnect();
  }, [loadMore]);

  const finalFiltered = useMemo(() => {
    if (!selectedSpecialty) return hospitals;
    const spec = SPECIALTIES.find((s) => s.id === selectedSpecialty);
    return spec
      ? hospitals.filter((h) => matchesSpecialty(h, spec))
      : hospitals;
  }, [hospitals, selectedSpecialty]);

  function handleGetLocation() {
    if (!navigator.geolocation) {
      setLocationError(t("hosp.geoUnsupported"));
      return;
    }
    setLocationLoading(true);
    setLocationError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        setNearbyOnly(true);
        setLocationLoading(false);
      },
      () => {
        setLocationError(t("hosp.geoDenied"));
        setLocationLoading(false);
      },
    );
  }

  function handleToggleFavorite(id: string) {
    toggleFavorite(id);
    setFavorites(getFavorites());
  }

  function handleToggleCompare(hospital: Hospital) {
    setCompareList((prev) => {
      if (prev.find((h) => h.id === hospital.id)) {
        return prev.filter((h) => h.id !== hospital.id);
      }
      if (prev.length >= 3) return prev;
      return [...prev, hospital];
    });
  }

  function handleShare(hospital: Hospital) {
    shareHospital(hospital, t);
    setShareToast(t("hosp.shared", { name: hospital.name }));
    setTimeout(() => setShareToast(null), 2500);
  }

  function openMap(mapLat: number, mapLng: number) {
    window.open(`https://www.google.com/maps?q=${mapLat},${mapLng}`, "_blank");
  }

  function resetFilters() {
    setEmergencyOnly(false);
    setFavoritesOnly(false);
    setSelectedSpecialty(null);
    setNearbyOnly(false);
    setSearch("");
  }

  const activeFiltersCount = [
    emergencyOnly,
    favoritesOnly,
    !!selectedSpecialty,
    nearbyOnly,
  ].filter(Boolean).length;

  return (
    <div className="flex flex-col min-h-screen pb-20 md:pb-0">
      <main className="flex-1 px-4 md:px-6 py-6 max-w-3xl w-full mx-auto space-y-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder={t("hosp.searchPh")}
            className="h-11 pl-9 pr-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2"
              aria-label={t("hosp.clear")}
            >
              <X className="w-4 h-4 text-gray-400" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={resetFilters}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
              activeFiltersCount === 0
                ? "bg-green-600 text-white border-green-600"
                : "text-gray-600 border-gray-200 hover:border-gray-300"
            }`}
          >
            {t("hosp.all")}
          </button>

          <button
            onClick={() => setEmergencyOnly((v) => !v)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all flex items-center gap-1 ${
              emergencyOnly
                ? "bg-red-500 text-white border-red-500"
                : "text-gray-600 border-gray-200 hover:border-gray-300"
            }`}
          >
            <AlertCircle className="w-3 h-3" />
            {t("hosp.fEmergency")}
          </button>

          <button
            onClick={() => {
              if (userLocation) {
                setNearbyOnly((v) => !v);
              } else {
                handleGetLocation();
              }
            }}
            disabled={locationLoading}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all flex items-center gap-1 ${
              nearbyOnly
                ? "bg-blue-500 text-white border-blue-500"
                : "text-gray-600 border-gray-200 hover:border-gray-300"
            }`}
          >
            {locationLoading ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Navigation className="w-3 h-3" />
            )}
            {t("hosp.nearby")}
          </button>

          <button
            onClick={() => setFavoritesOnly((v) => !v)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all flex items-center gap-1 ${
              favoritesOnly
                ? "bg-pink-500 text-white border-pink-500"
                : "text-gray-600 border-gray-200 hover:border-gray-300"
            }`}
          >
            <Heart className="w-3 h-3" />
            {t("hosp.saved")}
          </button>

          <button
            onClick={() => setShowSpecialtyPanel((v) => !v)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all flex items-center gap-1 ${
              selectedSpecialty
                ? "bg-purple-500 text-white border-purple-500"
                : "text-gray-600 border-gray-200 hover:border-gray-300"
            }`}
          >
            <SlidersHorizontal className="w-3 h-3" />
            {selectedSpecialty
              ? t(SPECIALTIES.find((s) => s.id === selectedSpecialty)!.labelKey)
              : t("hosp.specialty")}
          </button>
        </div>

        {showSpecialtyPanel && (
          <div className="flex flex-wrap gap-1.5 bg-gray-50 rounded-xl p-3">
            {SPECIALTIES.map((s) => (
              <button
                key={s.id}
                onClick={() => {
                  setSelectedSpecialty((v) => (v === s.id ? null : s.id));
                  setShowSpecialtyPanel(false);
                }}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                  selectedSpecialty === s.id
                    ? "bg-purple-500 text-white border-purple-500"
                    : "bg-white text-gray-600 border-gray-200 hover:border-purple-300"
                }`}
              >
                {t(s.labelKey)}
              </button>
            ))}
          </div>
        )}

        {locationError && (
          <p className="text-xs text-red-500 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            {locationError}
          </p>
        )}

        {compareList.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl px-3 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <GitCompare className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="text-xs text-blue-700 font-medium">
                {compareList.length === 1
                  ? t("hosp.selectedOne")
                  : t("hosp.selected", { n: n(compareList.length) })}
              </span>
              <div className="flex gap-1 flex-wrap">
                {compareList.map((h) => (
                  <span
                    key={h.id}
                    className="text-xs bg-white border border-blue-200 text-blue-700 px-2 py-0.5 rounded-full flex items-center gap-1"
                  >
                    {h.name.length > 15 ? h.name.slice(0, 15) + "…" : h.name}
                    <button onClick={() => handleToggleCompare(h)}>
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </span>
                ))}
              </div>
            </div>
            {compareList.length >= 2 && (
              <Button
                size="sm"
                className="h-7 text-xs bg-blue-600 hover:bg-blue-700 shrink-0"
                onClick={() => setShowCompare(true)}
              >
                {t("hosp.compare")}
              </Button>
            )}
          </div>
        )}

        {!loading && (
          <p className="text-xs text-gray-500">
            {finalFiltered.length === 1
              ? t("hosp.foundOne")
              : t("hosp.found", { n: n(finalFiltered.length) })}
            {totalCount > 0 && t("hosp.totalSuffix", { n: n(totalCount) })}
          </p>
        )}

        {loading && (
          <div className="flex justify-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-green-600" />
          </div>
        )}

        {!loading && finalFiltered.length === 0 && (
          <div className="bg-white rounded-xl border border-gray-100 text-center py-16 space-y-2">
            <p className="text-sm text-gray-400">{t("hosp.none")}</p>
            <button
              onClick={resetFilters}
              className="text-xs text-green-600 hover:underline"
            >
              {t("hosp.clearFilters")}
            </button>
          </div>
        )}

        <div className="space-y-3">
          {finalFiltered.map((hospital) => {
            const fav = favorites.includes(hospital.id);
            const inCompare = compareList.some((h) => h.id === hospital.id);
            const canCompare = compareList.length < 3 || inCompare;

            return (
              <div
                key={hospital.id}
                className={`bg-white rounded-xl border shadow-sm p-4 space-y-3 transition-all ${
                  inCompare
                    ? "border-blue-300 ring-1 ring-blue-200"
                    : "border-gray-100"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-gray-900 text-sm">
                        {hospital.name}
                      </h3>
                      {hospital.has_emergency && (
                        <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          {t("hosp.emergencyBadge")}
                        </span>
                      )}
                      {hospital.distance !== undefined && (
                        <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                          <Navigation className="w-3 h-3" />
                          {formatDistance(hospital.distance, t, locale)}
                        </span>
                      )}
                    </div>
                    {hospital.type && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        {hospital.type}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleToggleFavorite(hospital.id)}
                      title={fav ? t("hosp.unfav") : t("hosp.fav")}
                      className={`p-1.5 rounded-full transition-colors ${
                        fav
                          ? "text-pink-500 bg-pink-50"
                          : "text-gray-300 hover:text-pink-400"
                      }`}
                    >
                      <Heart
                        className="w-3.5 h-3.5"
                        fill={fav ? "currentColor" : "none"}
                      />
                    </button>
                    <button
                      onClick={() =>
                        canCompare && handleToggleCompare(hospital)
                      }
                      title={t("hosp.addCompare")}
                      disabled={!canCompare}
                      className={`p-1.5 rounded-full transition-colors ${
                        inCompare
                          ? "text-blue-500 bg-blue-50"
                          : canCompare
                            ? "text-gray-300 hover:text-blue-400"
                            : "text-gray-200 cursor-not-allowed"
                      }`}
                    >
                      <GitCompare className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleShare(hospital)}
                      title={t("hosp.share")}
                      className="p-1.5 rounded-full text-gray-300 hover:text-green-500 transition-colors"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  {hospital.address && (
                    <div className="flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-gray-400 mt-0.5 shrink-0" />
                      <p className="text-xs text-gray-600">
                        {hospital.address}
                      </p>
                    </div>
                  )}
                  {(hospital.district || hospital.upazila) && (
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full inline-block">
                      {[
                        localizeLocation("upazila", hospital.upazila, locale),
                        localizeLocation("district", hospital.district, locale),
                        localizeLocation("division", hospital.division, locale),
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  )}
                  {hospital.beds && (
                    <div className="flex items-center gap-2">
                      <BedDouble className="w-3.5 h-3.5 text-gray-400" />
                      <p className="text-xs text-gray-600">
                        {t("hosp.beds", { n: n(hospital.beds) })}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-wrap pt-1">
                  {hospital.emergency_phone && (
                    <a
                      href={`tel:${hospital.emergency_phone}`}
                      className="flex-1"
                    >
                      <Button
                        variant="outline"
                        className="w-full h-9 text-xs gap-1.5 text-red-600 border-red-200 hover:bg-red-50"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        {t("hosp.emergencyCall", {
                          phone: hospital.emergency_phone,
                        })}
                      </Button>
                    </a>
                  )}
                  {hospital.phone && (
                    <a href={`tel:${hospital.phone}`} className="flex-1">
                      <Button
                        variant="outline"
                        className="w-full h-9 text-xs gap-1.5 text-green-600 border-green-200 hover:bg-green-50"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        {hospital.phone}
                      </Button>
                    </a>
                  )}
                  {hospital.latitude && hospital.longitude && (
                    <Button
                      variant="outline"
                      className="h-9 text-xs gap-1.5 text-blue-600 border-blue-200 hover:bg-blue-50"
                      onClick={() =>
                        openMap(hospital.latitude!, hospital.longitude!)
                      }
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      {t("hosp.viewMap")}
                    </Button>
                  )}
                </div>

                <HospitalReviews
                  hospitalId={hospital.id}
                  initialCount={hospital.review_count}
                  initialAvg={hospital.avg_rating}
                />
              </div>
            );
          })}
        </div>

        {isLoadingMore && (
          <div className="flex justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-green-600" />
          </div>
        )}

        <div ref={observerTarget} className="h-4" />
      </main>

      {showCompare && (
        <HospitalCompareModal
          hospitals={compareList}
          onClose={() => setShowCompare(false)}
          onRemove={(id) => {
            handleToggleCompare(compareList.find((h) => h.id === id)!);
            if (compareList.length <= 2) setShowCompare(false);
          }}
        />
      )}

      {shareToast && (
        <div className="fixed bottom-28 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-4 py-2 rounded-full shadow-lg z-50 animate-in fade-in duration-150">
          {shareToast}
        </div>
      )}

      <EmergencyFloatingButton />
    </div>
  );
}
