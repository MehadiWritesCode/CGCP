"use client";

import { useState } from "react";
import { useForm, FormProvider, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2, AlertTriangle, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";

import {
  reportSchema,
  type ReportFormData,
} from "@/lib/schemas/citizen/reportSchema";
import { createReportAction } from "@/app/(citizen)/report/new/actions/createReport";
import type { ProfileData } from "@/lib/queries/citizen/profile";
import { CategorySection } from "./CategorySection";
import { DescriptionSection } from "./DescriptionSection";
import { LocationSection } from "./LocationSection";
import { MediaSection } from "./MediaSection";
import { ToggleRow } from "./ToggleRow";
import type { MediaFile } from "./MediaSection";
import { Topbar } from "../../Topbar";
import { getNearbyReports } from "@/app/(citizen)/report/new/actions/duplicate";

interface NewReportFormProps {
  profileLocation: ProfileData | null;
}

export function NewReportForm({ profileLocation }: NewReportFormProps) {
  const [loading, setLoading] = useState(false);
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [gpsLocation, setGpsLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  //  Fix 1: Correct useState generic syntax
  const [nearbyReports, setNearbyReports] = useState<
    {
      id: string;
      title: string;
      description: string;
      createdAt: string;
      distanceKm: number;
    }[]
  >([]);

  const [loadingNearby, setLoadingNearby] = useState(false);
  const [nearbyDismissed, setNearbyDismissed] = useState(false);

  async function fetchNearbyReports(lat: number, lng: number) {
    const category = methods.getValues("category");
    if (!category) return;

    setLoadingNearby(true);
    setNearbyDismissed(false);

    try {
      const results = await getNearbyReports({
        latitude: lat,
        longitude: lng,
        category,
        radiusKm: 0.5,
      });
      setNearbyReports(results);
    } catch (err) {
      console.error("fetchNearbyReports error:", err);
    } finally {
      setLoadingNearby(false);
    }
  }

  const methods = useForm<ReportFormData>({
    resolver: zodResolver(reportSchema),
    defaultValues: { is_anonymous: false, is_emergency: false },
  });

  const {
    watch,
    setValue,
    handleSubmit,
    formState: { errors },
  } = methods;
  const isAnonymous = watch("is_anonymous");
  const isEmergency = watch("is_emergency");

  // Count filled sections for progress bar
  const filledSections = [
    !!watch("parent_category") && !!watch("category"),
    !!watch("title") && !!watch("description"),
    !!watch("division") &&
      !!watch("district") &&
      !!watch("upazila") &&
      !!watch("union_or_ward") &&
      !!watch("address"),
  ].filter(Boolean).length;

  const onInvalid = () => {
    const firstError = Object.values(errors)[0];
    if (firstError?.message) {
      toast.error("ফর্ম পূরণ সম্পন্ন করুন", {
        description: firstError.message as string,
      });
    }
  };

  const onSubmit: SubmitHandler<ReportFormData> = async (data) => {
    setLoading(true);
    const fd = new FormData();

    // Append scalar fields
    (Object.keys(data) as (keyof ReportFormData)[]).forEach((key) => {
      fd.append(key, String(data[key]));
    });

    // GPS
    if (gpsLocation) {
      fd.append("latitude", String(gpsLocation.lat));
      fd.append("longitude", String(gpsLocation.lng));
    }

    // Media
    mediaFiles.forEach((m) => fd.append("media", m.file));

    const result = await createReportAction(fd);

    // redirect happens inside action on success, so result only arrives on error
    if (result && !result.success) {
      toast.error(result.message);
      if (result.errors) {
        for (const [field, messages] of Object.entries(result.errors)) {
          methods.setError(field as keyof ReportFormData, {
            message: (messages as string[])[0],
          });
        }
      }
    }
    setLoading(false);
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Topbar title="নতুন রিপোর্ট" />

      {/* Progress bar */}
      <div className="h-1 bg-gray-100">
        <div
          className="h-full bg-green-500 transition-all duration-500"
          style={{ width: `${(filledSections / 3) * 100}%` }}
        />
      </div>

      <main
        className="flex-1 px-4 md:px-6 py-5 max-w-4xl w-full mx-auto space-y-3"
        style={{ paddingBottom: "calc(56px + 1.25rem)" }}
      >
        <FormProvider {...methods}>
          <form
            onSubmit={handleSubmit(onSubmit, onInvalid)}
            noValidate
            className="space-y-3"
          >
            <ToggleRow
              icon={
                <AlertTriangle
                  className={`w-4 h-4 ${isEmergency ? "text-white" : "text-orange-400"}`}
                />
              }
              title="জরুরি রিপোর্ট"
              subtitle="জীবন বা সম্পদের তাৎক্ষণিক ঝুঁকি থাকলে চালু করুন"
              active={isEmergency}
              activeColor="border-red-400 bg-gradient-to-r from-red-500 to-orange-500"
              onClick={() => setValue("is_emergency", !isEmergency)}
            />

            <CategorySection />

            <DescriptionSection />

            {/*  Fix 2: Removed duplicate LocationSection */}
            <LocationSection
              profileLocation={profileLocation}
              gpsLocation={gpsLocation}
              onGpsLocation={(loc) => {
                setGpsLocation(loc);
                fetchNearbyReports(loc.lat, loc.lng);
              }}
            />

            {/* Nearby Reports Warning */}
            {loadingNearby && (
              <div className="flex items-center gap-2 px-4 py-3 bg-white rounded-xl border border-gray-200">
                <Loader2 className="w-4 h-4 animate-spin text-blue-500" />
                <span className="text-sm text-gray-500">
                  আশেপাশের রিপোর্ট খুঁজছি...
                </span>
              </div>
            )}

            {!loadingNearby && nearbyReports.length > 0 && !nearbyDismissed && (
              <div className="bg-amber-50 border border-amber-300 rounded-xl p-4 space-y-3">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-semibold text-amber-900 text-sm">
                      ⚠️ এই এলাকায় {nearbyReports.length}টি একই রিপোর্ট আছে
                    </p>
                    <p className="text-xs text-amber-700 mt-0.5">
                      একই সমস্যা হলে নতুন রিপোর্ট না দিলেও চলবে
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setNearbyDismissed(true)}
                    className="text-amber-400 hover:text-amber-700 text-lg leading-none ml-2"
                  >
                    ✕
                  </button>
                </div>

                {/* Report List */}
                <div className="space-y-2 max-h-52 overflow-y-auto">
                  {nearbyReports.map((r) => (
                    <div
                      key={r.id}
                      className="bg-white rounded-lg p-3 border border-amber-200"
                    >
                      <p className="font-medium text-gray-900 text-sm">
                        {r.title}
                      </p>
                      <p className="text-xs text-gray-500 mt-0.5 line-clamp-2">
                        {r.description}
                      </p>
                      <div className="flex gap-3 mt-1.5 text-xs text-gray-400">
                        <span>
                          📅 {new Date(r.createdAt).toLocaleDateString("bn-BD")}
                        </span>
                        <span>📍 {(r.distanceKm * 1000).toFixed(0)}m দূরে</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Continue anyway */}
                <button
                  type="button"
                  onClick={() => setNearbyDismissed(true)}
                  className="text-xs text-amber-700 hover:text-amber-900 underline font-medium"
                >
                  যাই হোক, নতুন রিপোর্ট জমা দেব →
                </button>
              </div>
            )}

            <MediaSection files={mediaFiles} onChange={setMediaFiles} />

            <ToggleRow
              icon={
                <EyeOff
                  className={`w-4 h-4 ${isAnonymous ? "text-white" : "text-purple-400"}`}
                />
              }
              title="পরিচয় গোপন রাখুন"
              subtitle="আপনার নাম ও তথ্য প্রকাশ করা হবে না"
              active={isAnonymous}
              activeColor="border-purple-400 bg-gradient-to-r from-purple-500 to-indigo-500"
              onClick={() => setValue("is_anonymous", !isAnonymous)}
            />

            <Button
              type="submit"
              className="w-full h-12 bg-green-600 hover:bg-green-700 active:bg-green-800 text-white font-semibold text-[15px] rounded-xl shadow-sm transition-all"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  জমা দেওয়া হচ্ছে...
                </span>
              ) : (
                "রিপোর্ট জমা দিন"
              )}
            </Button>
          </form>
        </FormProvider>
      </main>
    </div>
  );
}
