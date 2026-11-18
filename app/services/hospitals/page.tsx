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

import { useState, useEffect, useCallback, useRef } from "react";
import { getHospitalsPage, getHospitalsCount } from "./actions";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import HospitalReviews from "@/components/services/hospitals/HospitalReview";
import HospitalCompareModal from "@/components/services/hospitals/HospitalCompareModal";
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

interface Hospital {
  id: string;
  name: string;
  type: string | null;
  phone: string | null;
  emergency_phone: string | null;
  address: string | null;
  division: string | null;
  district: string | null;
  upazila: string | null;
  beds: number | null;
  has_emergency: boolean | null;
  latitude: number | null;
  longitude: number | null;
  distance?: number;
}

export default function HospitalsPage() {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);

  // Filters
  const [search, setSearch] = useState("");
  const [emergencyOnly, setEmergencyOnly] = useState(false);
  const [nearbyOnly, setNearbyOnly] = useState(false);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [selectedSpecialty, setSelectedSpecialty] = useState<string | null>(
    null,
  );
  const [showSpecialtyPanel, setShowSpecialtyPanel] = useState(false);

  // Location
  const [userLocation, setUserLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);

  // Favorites
  const [favorites, setFavorites] = useState<string[]>([]);

  // Compare
  const [compareList, setCompareList] = useState<Hospital[]>([]);
  const [showCompare, setShowCompare] = useState(false);

  // Share toast
  const [shareToast, setShareToast] = useState<string | null>(null);

  // Infinite scroll
  const observerTarget = useRef<HTMLDivElement>(null);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // Load favorites on mount
  useEffect(() => {
    setFavorites(getFavorites());
  }, []);

  // Client-side filtering for specialty (since it's not in server action yet)
  const filteredBySpecialty = selectedSpecialty
    ? hospitals.filter((h) => {
        const spec = SPECIALTIES.find((s) => s.label === selectedSpecialty);
        return spec ? matchesSpecialty(h, spec) : true;
      })
    : hospitals;

  // Apply additional distance sorting if nearby
  const finalFiltered = nearbyOnly
    ? filteredBySpecialty.sort((a, b) => (a.distance ?? 0) - (b.distance ?? 0))
    : filteredBySpecialty;

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          hasMore &&
          !loading &&
          !isLoadingMore &&
          finalFiltered.length > 0
        ) {
          setIsLoadingMore(true);
        }
      },
      { threshold: 0.1 },
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => {
      if (observerTarget.current) {
        observer.unobserve(observerTarget.current);
      }
    };
  }, [hasMore, loading, isLoadingMore, finalFiltered.length]);

  // Fetch hospitals from server action
  const fetchHospitals = useCallback(
    async (page: number = 0) => {
      setLoading(true);
      try {
        const result = await getHospitalsPage({
          page,
          search: search.trim(),
          emergencyOnly,
          nearbyOnly,
          favoritesOnly: favoritesOnly && !nearbyOnly,
          userLocation: nearbyOnly ? userLocation : null,
          favorites: favoritesOnly ? favorites : undefined,
        });

        if (page === 0) {
          setHospitals(result.data);
        } else {
          setHospitals((prev) => [...prev, ...result.data]);
        }

        setHasMore(result.hasMore);
        setTotalCount(result.total ?? 0);
        setCurrentPage(page);
      } catch (error) {
        console.error("Error fetching hospitals:", error);
      } finally {
        setLoading(false);
      }
    },
    [search, emergencyOnly, nearbyOnly, favoritesOnly, userLocation, favorites],
  );

  // Fetch count for non-nearby filters
  const fetchCount = useCallback(async () => {
    try {
      const count = await getHospitalsCount({
        search: search.trim(),
        emergencyOnly,
        favoritesOnly: favoritesOnly && !nearbyOnly,
        favorites: favoritesOnly ? favorites : undefined,
      });
      setTotalCount(count);
    } catch (error) {
      console.error("Error fetching count:", error);
    }
  }, [search, emergencyOnly, favoritesOnly, favorites, nearbyOnly]);

  // Handle filter/search changes
  useEffect(() => {
    setCurrentPage(0);
    fetchHospitals(0);
    if (!nearbyOnly) {
      fetchCount();
    }
  }, [
    search,
    emergencyOnly,
    nearbyOnly,
    favoritesOnly,
    userLocation,
    favorites,
    fetchHospitals,
    fetchCount,
  ]);

  function handleGetLocation() {
    if (!navigator.geolocation) {
      setLocationError("আপনার ব্রাউজার লোকেশন সমর্থন করে না");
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
        setLocationError("লোকেশন অ্যাক্সেস করা যায়নি");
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
    shareHospital(hospital);
    setShareToast(`"${hospital.name}" শেয়ার করা হয়েছে`);
    setTimeout(() => setShareToast(null), 2500);
  }

  function openMap(lat: number, lng: number) {
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, "_blank");
  }

  // Handle infinite scroll load more
  useEffect(() => {
    if (isLoadingMore) {
      fetchHospitals(currentPage + 1);
      setIsLoadingMore(false);
    }
  }, [isLoadingMore, currentPage, fetchHospitals]);

  const activeFiltersCount = [
    emergencyOnly,
    favoritesOnly,
    !!selectedSpecialty,
    nearbyOnly,
  ].filter(Boolean).length;

  return (
    <div className="flex flex-col min-h-screen pb-20 md:pb-0">
      <main className="flex-1 px-4 md:px-6 py-6 max-w-3xl w-full mx-auto space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="বাংলা বা English এ নাম, জেলা, ধরন লিখুন..."
            className="h-11 pl-9 pr-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2"
            >
              <X className="w-4 h-4 text-gray-400" />
            </button>
          )}
        </div>

        {/* Filter bar */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => {
              setEmergencyOnly(false);
              setFavoritesOnly(false);
              setSelectedSpecialty(null);
              setNearbyOnly(false);
              setSearch("");
            }}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
              activeFiltersCount === 0
                ? "bg-green-600 text-white border-green-600"
                : "text-gray-600 border-gray-200 hover:border-gray-300"
            }`}
          >
            সব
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
            জরুরি সেবা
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
            নিকটতম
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
            সেভ করা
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
            {selectedSpecialty ?? "বিশেষত্ব"}
          </button>
        </div>

        {/* Specialty panel */}
        {showSpecialtyPanel && (
          <div className="flex flex-wrap gap-1.5 bg-gray-50 rounded-xl p-3">
            {SPECIALTIES.map((s) => (
              <button
                key={s.label}
                onClick={() => {
                  setSelectedSpecialty((v) => (v === s.label ? null : s.label));
                  setShowSpecialtyPanel(false);
                }}
                className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
                  selectedSpecialty === s.label
                    ? "bg-purple-500 text-white border-purple-500"
                    : "bg-white text-gray-600 border-gray-200 hover:border-purple-300"
                }`}
              >
                {s.label}
              </button>
            ))}
          </div>
        )}

        {/* Location error */}
        {locationError && (
          <p className="text-xs text-red-500 flex items-center gap-1">
            <AlertCircle className="w-3 h-3" />
            {locationError}
          </p>
        )}

        {/* Compare bar */}
        {compareList.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-xl px-3 py-2.5 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 flex-wrap">
              <GitCompare className="w-3.5 h-3.5 text-blue-600 shrink-0" />
              <span className="text-xs text-blue-700 font-medium">
                {compareList.length}টি হাসপাতাল নির্বাচিত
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
                তুলনা করুন
              </Button>
            )}
          </div>
        )}

        {/* Results count */}
        {!loading && (
          <p className="text-xs text-gray-500">
            {finalFiltered.length}টি হাসপাতাল পাওয়া গেছে
            {totalCount > 0 && ` (মোট: ${totalCount})`}
          </p>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-green-600" />
          </div>
        )}

        {/* Empty */}
        {!loading && finalFiltered.length === 0 && (
          <div className="bg-white rounded-xl border border-gray-100 text-center py-16 space-y-2">
            <p className="text-sm text-gray-400">কোনো হাসপাতাল পাওয়া যায়নি</p>
            <button
              onClick={() => {
                setSearch("");
                setEmergencyOnly(false);
                setFavoritesOnly(false);
                setSelectedSpecialty(null);
                setNearbyOnly(false);
              }}
              className="text-xs text-green-600 hover:underline"
            >
              সব ফিল্টার সরিয়ে দিন
            </button>
          </div>
        )}

        {/* Hospital Cards */}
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
                {/* Header */}
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-gray-900 text-sm">
                        {hospital.name}
                      </h3>
                      {hospital.has_emergency && (
                        <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                          <AlertCircle className="w-3 h-3" />
                          জরুরি
                        </span>
                      )}
                      {hospital.distance !== undefined && (
                        <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full font-medium flex items-center gap-1">
                          <Navigation className="w-3 h-3" />
                          {formatDistance(hospital.distance)}
                        </span>
                      )}
                    </div>
                    {hospital.type && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        {hospital.type}
                      </p>
                    )}
                  </div>

                  {/* Card actions: Favorite, Compare, Share */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleToggleFavorite(hospital.id)}
                      title={fav ? "সরিয়ে দিন" : "সেভ করুন"}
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
                      title="তুলনায় যোগ করুন"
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
                      title="শেয়ার করুন"
                      className="p-1.5 rounded-full text-gray-300 hover:text-green-500 transition-colors"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Info */}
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
                      {[hospital.upazila, hospital.district, hospital.division]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  )}
                  {hospital.beds && (
                    <div className="flex items-center gap-2">
                      <BedDouble className="w-3.5 h-3.5 text-gray-400" />
                      <p className="text-xs text-gray-600">
                        {hospital.beds} শয্যা
                      </p>
                    </div>
                  )}
                </div>

                {/* Actions */}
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
                        জরুরি: {hospital.emergency_phone}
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
                      মানচিত্রে দেখুন
                    </Button>
                  )}
                </div>

                <HospitalReviews hospitalId={hospital.id} />
              </div>
            );
          })}
        </div>

        {/* Infinite Scroll Loading Indicator */}
        {hasMore && isLoadingMore && (
          <div className="flex justify-center py-8">
            <Loader2 className="w-5 h-5 animate-spin text-green-600" />
          </div>
        )}

        {/* Infinite Scroll Observer Target */}
        <div ref={observerTarget} className="h-4" />
      </main>

      {/* Compare Modal */}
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

      {/* Share toast */}
      {shareToast && (
        <div className="fixed bottom-28 left-1/2 -translate-x-1/2 bg-gray-800 text-white text-xs px-4 py-2 rounded-full shadow-lg z-50 animate-in fade-in duration-150">
          {shareToast}
        </div>
      )}

      {/* Emergency Floating Button */}
      <EmergencyFloatingButton />
    </div>
  );
}
