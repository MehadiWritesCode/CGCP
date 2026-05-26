"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Resolver, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { Topbar } from "@/components/layout/citizen/Topbar";
import {
  MapPin,
  Upload,
  X,
  AlertTriangle,
  EyeOff,
  Loader2,
} from "lucide-react";
import { v4 as uuidv4 } from "uuid";

const categories = [
  { value: "road_damage", label: "রাস্তার ক্ষতি", emoji: "🛣️" },
  { value: "power_outage", label: "বিদ্যুৎ বিভ্রাট", emoji: "⚡" },
  { value: "water_supply", label: "পানি সরবরাহ", emoji: "💧" },
  { value: "crime", label: "অপরাধ", emoji: "🚨" },
  { value: "emergency", label: "জরুরি অবস্থা", emoji: "🆘" },
  { value: "garbage", label: "ময়লা আবর্জনা", emoji: "🗑️" },
  { value: "drainage", label: "ড্রেনেজ সমস্যা", emoji: "🌊" },
  { value: "street_light", label: "রাস্তার আলো", emoji: "💡" },
  { value: "public_property", label: "সরকারি সম্পদ", emoji: "🏛️" },
  { value: "fire", label: "আগুন", emoji: "🔥" },
  { value: "health_hazard", label: "স্বাস্থ্য ঝুঁকি", emoji: "⚕️" },
  { value: "other", label: "অন্যান্য", emoji: "📋" },
];

const schema = z.object({
  title: z
    .string()
    .min(5, "শিরোনাম কমপক্ষে ৫ অক্ষরের হতে হবে")
    .max(150, "শিরোনাম ১৫০ অক্ষরের বেশি হবে না"),
  description: z.string().min(20, "বিবরণ কমপক্ষে ২০ অক্ষরের হতে হবে"),
  category: z.string().min(1, "বিভাগ নির্বাচন করুন"),
  address: z.string().min(1, "ঠিকানা দিন"),
  is_anonymous: z.boolean().default(false),
  is_emergency: z.boolean().default(false),
});

type FormData = z.infer<typeof schema>;

interface MediaFile {
  file: File;
  preview: string;
  type: "image" | "video";
}

export default function NewReportPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [locating, setLocating] = useState(false);
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [location, setLocation] = useState<{
    lat: number;
    lng: number;
  } | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema) as Resolver<FormData>,
    defaultValues: {
      is_anonymous: false,
      is_emergency: false,
    },
  });

  const isAnonymous = watch("is_anonymous");
  const isEmergency = watch("is_emergency");
  const selectedCategory = watch("category");

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (mediaFiles.length + files.length > 5) {
      toast.error("সর্বোচ্চ ৫টি ফাইল আপলোড করা যাবে");
      return;
    }

    const newFiles: MediaFile[] = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      type: file.type.startsWith("video/") ? "video" : "image",
    }));

    setMediaFiles((prev) => [...prev, ...newFiles]);
  }

  function removeFile(index: number) {
    setMediaFiles((prev) => {
      URL.revokeObjectURL(prev[index].preview);
      return prev.filter((_, i) => i !== index);
    });
  }

  async function getLocation() {
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        });
        toast.success("অবস্থান পাওয়া গেছে!");
        setLocating(false);
      },
      () => {
        toast.error("অবস্থান পাওয়া যায়নি");
        setLocating(false);
      },
    );
  }

  async function uploadMedia(
    supabase: ReturnType<typeof createClient>,
    reportId: string,
    userId: string,
  ) {
    for (const media of mediaFiles) {
      const ext = media.file.name.split(".").pop();
      const path = `${userId}/${reportId}/${uuidv4()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from("report-media")
        .upload(path, media.file);

      if (uploadError) continue;

      const { data: urlData } = supabase.storage
        .from("report-media")
        .getPublicUrl(path);

      await supabase.from("report_media").insert({
        report_id: reportId,
        uploaded_by: userId,
        media_type: media.type,
        storage_path: path,
        public_url: urlData.publicUrl,
        file_size_kb: Math.round(media.file.size / 1024),
        mime_type: media.file.type,
      });
    }
  }

  async function onSubmit(data: FormData) {
    setLoading(true);
    const supabase = createClient();

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      router.push("/login");
      return;
    }

    // Get profile for location data
    const { data: profile } = await supabase
      .from("profiles")
      .select("division, district, upazila")
      .eq("id", user.id)
      .single();

    const { data: report, error } = await supabase
      .from("reports")
      .insert({
        citizen_id: user.id,
        title: data.title,
        description: data.description,
        category: data.category as never,
        address: data.address,
        latitude: location?.lat ?? null,
        longitude: location?.lng ?? null,
        division: profile?.division ?? null,
        district: profile?.district ?? null,
        upazila: profile?.upazila ?? null,
        is_anonymous: data.is_anonymous,
        is_emergency: data.is_emergency,
      })
      .select()
      .single();

    if (error || !report) {
      toast.error("রিপোর্ট জমা দিতে ব্যর্থ হয়েছে", {
        description: error?.message,
      });
      setLoading(false);
      return;
    }

    // Upload media
    if (mediaFiles.length > 0) {
      await uploadMedia(supabase, report.id, user.id);
    }

    toast.success("রিপোর্ট সফলভাবে জমা হয়েছে!");
    router.push(`/report/${report.id}`);
  }

  return (
    <div className="flex flex-col min-h-screen pb-20 md:pb-0">
      <Topbar title="নতুন রিপোর্ট" />

      <main className="flex-1 px-4 md:px-6 py-6 max-w-2xl w-full mx-auto">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* Emergency Toggle */}
          <button
            type="button"
            onClick={() => setValue("is_emergency", !isEmergency)}
            className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition-all ${
              isEmergency
                ? "border-red-400 bg-red-50"
                : "border-gray-200 bg-white hover:border-gray-300"
            }`}
          >
            <AlertTriangle
              className={`w-5 h-5 ${isEmergency ? "text-red-500" : "text-gray-400"}`}
            />
            <div className="text-left flex-1">
              <p
                className={`font-medium text-sm ${isEmergency ? "text-red-700" : "text-gray-700"}`}
              >
                জরুরি রিপোর্ট
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                জীবন বা সম্পদের তাৎক্ষণিক ঝুঁকি থাকলে চালু করুন
              </p>
            </div>
            <div
              className={`w-11 h-6 rounded-full transition-colors ${isEmergency ? "bg-red-500" : "bg-gray-200"}`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full shadow mt-0.5 transition-transform ${isEmergency ? "translate-x-5" : "translate-x-0.5"}`}
              />
            </div>
          </button>

          {/* Category */}
          <Card className="border border-gray-200 shadow-sm">
            <CardHeader className="pb-3">
              <h2 className="font-semibold text-gray-800 text-sm">
                সমস্যার ধরন <span className="text-red-500">*</span>
              </h2>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setValue("category", cat.value)}
                    className={`flex flex-col items-center gap-1.5 p-2.5 rounded-lg border transition-all text-center ${
                      selectedCategory === cat.value
                        ? "border-green-500 bg-green-50"
                        : "border-gray-100 hover:border-gray-200 bg-white"
                    }`}
                  >
                    <span className="text-xl">{cat.emoji}</span>
                    <span
                      className={`text-xs leading-tight ${
                        selectedCategory === cat.value
                          ? "text-green-700 font-medium"
                          : "text-gray-600"
                      }`}
                    >
                      {cat.label}
                    </span>
                  </button>
                ))}
              </div>
              {errors.category && (
                <p className="text-xs text-red-500 mt-2">
                  {errors.category.message}
                </p>
              )}
              <input type="hidden" {...register("category")} />
            </CardContent>
          </Card>

          {/* Title & Description */}
          <Card className="border border-gray-200 shadow-sm">
            <CardHeader className="pb-3">
              <h2 className="font-semibold text-gray-800 text-sm">
                রিপোর্টের বিবরণ
              </h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-sm text-gray-700">
                  শিরোনাম <span className="text-red-500">*</span>
                </Label>
                <Input
                  placeholder="সংক্ষেপে সমস্যাটি লিখুন"
                  className="h-11"
                  {...register("title")}
                />
                {errors.title && (
                  <p className="text-xs text-red-500">{errors.title.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm text-gray-700">
                  বিস্তারিত বিবরণ <span className="text-red-500">*</span>
                </Label>
                <textarea
                  placeholder="সমস্যাটি বিস্তারিত বর্ণনা করুন (কমপক্ষে ২০ অক্ষর)"
                  className="w-full min-h-28 px-3 py-2.5 text-sm rounded-md border border-gray-200 focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                  {...register("description")}
                />
                {errors.description && (
                  <p className="text-xs text-red-500">
                    {errors.description.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Location */}
          <Card className="border border-gray-200 shadow-sm">
            <CardHeader className="pb-3">
              <h2 className="font-semibold text-gray-800 text-sm">অবস্থান</h2>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                type="button"
                variant="outline"
                className={`w-full h-11 gap-2 text-sm ${
                  location
                    ? "border-green-400 text-green-700 bg-green-50"
                    : "text-gray-600"
                }`}
                onClick={getLocation}
                disabled={locating}
              >
                {locating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <MapPin className="w-4 h-4" />
                )}
                {location
                  ? `GPS: ${location.lat.toFixed(4)}, ${location.lng.toFixed(4)}`
                  : "GPS অবস্থান নিন"}
              </Button>

              <div className="space-y-1.5">
                <Label className="text-sm text-gray-700">
                  ঠিকানা <span className="text-red-500">*</span>
                </Label>
                <Input
                  placeholder="রাস্তা, এলাকা, উপজেলা"
                  className="h-11"
                  {...register("address")}
                />
                {errors.address && (
                  <p className="text-xs text-red-500">
                    {errors.address.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Media Upload */}
          <Card className="border border-gray-200 shadow-sm">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-gray-800 text-sm">
                  ছবি / ভিডিও{" "}
                  <span className="text-gray-400 font-normal">(ঐচ্ছিক)</span>
                </h2>
                <span className="text-xs text-gray-400">
                  {mediaFiles.length}/৫
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Preview */}
              {mediaFiles.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {mediaFiles.map((media, i) => (
                    <div
                      key={i}
                      className="relative aspect-square rounded-lg overflow-hidden border border-gray-200"
                    >
                      {media.type === "image" ? (
                        <img
                          src={media.preview}
                          alt=""
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <video
                          src={media.preview}
                          className="w-full h-full object-cover"
                        />
                      )}
                      <button
                        type="button"
                        onClick={() => removeFile(i)}
                        className="absolute top-1 right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center"
                      >
                        <X className="w-3 h-3 text-white" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {mediaFiles.length < 5 && (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full border-2 border-dashed border-gray-200 rounded-xl p-6 flex flex-col items-center gap-2 hover:border-green-300 hover:bg-green-50 transition-all"
                >
                  <Upload className="w-6 h-6 text-gray-400" />
                  <p className="text-sm text-gray-500">ছবি বা ভিডিও যোগ করুন</p>
                  <p className="text-xs text-gray-400">
                    সর্বোচ্চ ৫টি ফাইল, প্রতিটি ১০MB পর্যন্ত
                  </p>
                </button>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,video/*"
                multiple
                className="hidden"
                onChange={handleFileChange}
              />
            </CardContent>
          </Card>

          {/* Anonymous Toggle */}
          <button
            type="button"
            onClick={() => setValue("is_anonymous", !isAnonymous)}
            className={`w-full flex items-center gap-3 p-4 rounded-xl border transition-all ${
              isAnonymous
                ? "border-purple-300 bg-purple-50"
                : "border-gray-200 bg-white hover:border-gray-300"
            }`}
          >
            <EyeOff
              className={`w-5 h-5 ${isAnonymous ? "text-purple-500" : "text-gray-400"}`}
            />
            <div className="text-left flex-1">
              <p
                className={`font-medium text-sm ${isAnonymous ? "text-purple-700" : "text-gray-700"}`}
              >
                পরিচয় গোপন রাখুন
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                আপনার নাম প্রকাশ করা হবে না
              </p>
            </div>
            <div
              className={`w-11 h-6 rounded-full transition-colors ${isAnonymous ? "bg-purple-500" : "bg-gray-200"}`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full shadow mt-0.5 transition-transform ${isAnonymous ? "translate-x-5" : "translate-x-0.5"}`}
              />
            </div>
          </button>

          {/* Submit */}
          <Button
            type="submit"
            className="w-full h-12 bg-green-600 hover:bg-green-700 text-white font-medium text-base"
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
      </main>
    </div>
  );
}
