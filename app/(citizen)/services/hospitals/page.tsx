"use client";

import { useState, useEffect } from "react";
import { Topbar } from "@/components/layout/citizen/Topbar";
import { createClient } from "@/lib/supabase/client";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Search,
  Phone,
  MapPin,
  AlertCircle,
  Loader2,
  BedDouble,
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
}

export default function HospitalsPage() {
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [filtered, setFiltered] = useState<Hospital[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [emergencyOnly, setEmergencyOnly] = useState(false);

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const { data } = await supabase
        .from("hospitals")
        .select("*")
        .eq("is_active", true)
        .order("name");
      setHospitals(data ?? []);
      setFiltered(data ?? []);
      setLoading(false);
    }
    load();
  }, []);

  useEffect(() => {
    let result = hospitals;
    if (emergencyOnly) {
      result = result.filter((h) => h.has_emergency);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (h) =>
          h.name.toLowerCase().includes(q) ||
          h.district?.toLowerCase().includes(q) ||
          h.upazila?.toLowerCase().includes(q) ||
          h.address?.toLowerCase().includes(q),
      );
    }
    setFiltered(result);
  }, [search, emergencyOnly, hospitals]);

  function openMap(lat: number, lng: number) {
    window.open(`https://www.google.com/maps?q=${lat},${lng}`, "_blank");
  }

  return (
    <div className="flex flex-col min-h-screen pb-20 md:pb-0">
      <Topbar title="হাসপাতাল খুঁজুন" />

      <main className="flex-1 px-4 md:px-6 py-6 max-w-3xl w-full mx-auto space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="হাসপাতালের নাম, জেলা বা উপজেলা লিখুন..."
            className="h-11 pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Filter */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setEmergencyOnly(false)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all ${
              !emergencyOnly
                ? "bg-green-600 text-white border-green-600"
                : "text-gray-600 border-gray-200 hover:border-gray-300"
            }`}
          >
            সব হাসপাতাল
          </button>
          <button
            onClick={() => setEmergencyOnly(true)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-all flex items-center gap-1 ${
              emergencyOnly
                ? "bg-red-500 text-white border-red-500"
                : "text-gray-600 border-gray-200 hover:border-gray-300"
            }`}
          >
            <AlertCircle className="w-3 h-3" />
            জরুরি সেবা আছে
          </button>
        </div>

        {/* Results count */}
        {!loading && (
          <p className="text-xs text-gray-500">
            {filtered.length}টি হাসপাতাল পাওয়া গেছে
          </p>
        )}

        {/* Loading */}
        {loading && (
          <div className="flex justify-center py-16">
            <Loader2 className="w-6 h-6 animate-spin text-green-600" />
          </div>
        )}

        {/* Empty */}
        {!loading && filtered.length === 0 && (
          <div className="bg-white rounded-xl border border-gray-100 text-center py-16">
            <p className="text-sm text-gray-400">কোনো হাসপাতাল পাওয়া যায়নি</p>
          </div>
        )}

        {/* Hospital Cards */}
        <div className="space-y-3">
          {filtered.map((hospital) => (
            <div
              key={hospital.id}
              className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 space-y-3"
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
                  </div>
                  {hospital.type && (
                    <p className="text-xs text-gray-400 mt-0.5">
                      {hospital.type}
                    </p>
                  )}
                </div>
              </div>

              {/* Info */}
              <div className="space-y-1.5">
                {hospital.address && (
                  <div className="flex items-start gap-2">
                    <MapPin className="w-3.5 h-3.5 text-gray-400 mt-0.5 shrink-0" />
                    <p className="text-xs text-gray-600">{hospital.address}</p>
                  </div>
                )}
                {(hospital.district || hospital.upazila) && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
                      {[hospital.upazila, hospital.district, hospital.division]
                        .filter(Boolean)
                        .join(", ")}
                    </span>
                  </div>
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
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
