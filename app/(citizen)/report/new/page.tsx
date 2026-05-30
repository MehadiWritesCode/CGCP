"use client";

import { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm, type SubmitHandler } from "react-hook-form";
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
import { categories, colorMap } from "@/lib/constants/categories";
import {
  divisions,
  districts,
  upazilas,
  unions,
  type District,
  type Upazila,
  type Union,
} from "@/data/location";
import Image from "next/image";
import type { TablesInsert } from "@/types/database.types";

const schema = z.object({
  title: z
    .string()
    .min(5, "শিরোনাম কমপক্ষে ৫ অক্ষরের হতে হবে")
    .max(150, "শিরোনাম ১৫০ অক্ষরের বেশি হবে না"),
  description: z.string().min(20, "বিবরণ কমপক্ষে ২০ অক্ষরের হতে হবে"),
  parent_category: z.string().min(1, "প্রধান বিভাগ নির্বাচন করুন"),
  category: z.string().min(1, "উপ-বিভাগ নির্বাচন করুন"),
  division: z.string().min(1, "বিভাগ নির্বাচন করুন"),
  district: z.string().min(1, "জেলা নির্বাচন করুন"),
  upazila: z.string().min(1, "উপজেলা নির্বাচন করুন"),
  union_or_ward: z.string().min(1, "ইউনিয়ন নির্বাচন করুন"),
  address: z.string().min(1, "বিস্তারিত ঠিকানা দিন"),
  is_anonymous: z.boolean().default(false),
  is_emergency: z.boolean().default(false),
});

type FormData = z.infer<typeof schema>;

interface MediaFile {
  file: File;
  preview: string;
  type: "image" | "video";
}

interface ProfileLocation {
  division: string | null;
  district: string | null;
  upazila: string | null;
  union_or_ward: string | null;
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
  const [filteredDistricts, setFilteredDistricts] = useState<District[]>([]);
  const [filteredUpazilas, setFilteredUpazilas] = useState<Upazila[]>([]);
  const [filteredUnions, setFilteredUnions] = useState<Union[]>([]);
  const [profileLocation, setProfileLocation] =
    useState<ProfileLocation | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { is_anonymous: false, is_emergency: false },
  });

  const isAnonymous = watch("is_anonymous");
  const isEmergency = watch("is_emergency");
  const selectedParent = watch("parent_category");
  const selectedCategory = watch("category");
  const selectedDivision = watch("division");
  const selectedDistrict = watch("district");
  const selectedUpazila = watch("upazila");

  const activeParent = categories.find((c) => c.value === selectedParent);

  // Load profile location
  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { data } = await supabase
        .from("profiles")
        .select("division, district, upazila, union_or_ward")
        .eq("id", user.id)
        .single();
      if (data) setProfileLocation(data as ProfileLocation);
    }
    load();
  }, []);

  // Division → District
  useEffect(() => {
    if (!selectedDivision) return;
    const div = divisions.find((d) => d.bn_name === selectedDivision);
    if (div) {
      setFilteredDistricts(districts.filter((d) => d.division_id === div.id));
      setFilteredUpazilas([]);
      setFilteredUnions([]);
    }
  }, [selectedDivision]);

  // District → Upazila
  useEffect(() => {
    if (!selectedDistrict) return;
    const dist = districts.find((d) => d.bn_name === selectedDistrict);
    if (dist) {
      setFilteredUpazilas(upazilas.filter((u) => u.district_id === dist.id));
      setFilteredUnions([]);
    }
  }, [selectedDistrict]);

  // Upazila → Union
  useEffect(() => {
    if (!selectedUpazila) return;
    const upaz = upazilas.find((u) => u.bn_name === selectedUpazila);
    if (upaz) {
      setFilteredUnions(unions.filter((u) => u.upazilla_id === upaz.id));
    }
  }, [selectedUpazila]);

  // Reset sub-category when parent changes
  useEffect(() => {
    setValue("category", "");
  }, [selectedParent, setValue]);

  function applyProfileLocation() {
    if (!profileLocation) return;
    setValue("division", profileLocation.division ?? "");
    setValue("district", profileLocation.district ?? "");
    setValue("upazila", profileLocation.upazila ?? "");
    setValue("union_or_ward", profileLocation.union_or_ward ?? "");

    const div = divisions.find((d) => d.bn_name === profileLocation.division);
    if (div) {
      const dists = districts.filter((d) => d.division_id === div.id);
      setFilteredDistricts(dists);
      const dist = dists.find((d) => d.bn_name === profileLocation.district);
      if (dist) {
        const upaz = upazilas.filter((u) => u.district_id === dist.id);
        setFilteredUpazilas(upaz);
        const upazItem = upaz.find(
          (u) => u.bn_name === profileLocation.upazila,
        );
        if (upazItem) {
          setFilteredUnions(
            unions.filter((u) => u.upazilla_id === upazItem.id),
          );
        }
      }
    }
    toast.success("প্রোফাইলের ঠিকানা যোগ হয়েছে");
  }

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
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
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
      const { error } = await supabase.storage
        .from("report-media")
        .upload(path, media.file);
      if (error) continue;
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

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      router.push("/login");
      return;
    }

    const insertData: TablesInsert<"reports"> = {
      citizen_id: user.id,
      title: data.title,
      description: data.description,
      sub_category: data.category,
      address: data.address,
      latitude: location?.lat ?? null,
      longitude: location?.lng ?? null,
      division: data.division,
      district: data.district,
      upazila: data.upazila,
      union_or_ward: data.union_or_ward,
      is_anonymous: data.is_anonymous,
      is_emergency: data.is_emergency,
    };

    const { data: report, error } = await supabase
      .from("reports")
      .insert(insertData)
      .select()
      .single();

    if (error || !report) {
      toast.error("রিপোর্ট জমা দিতে ব্যর্থ হয়েছে", {
        description: error?.message,
      });
      setLoading(false);
      return;
    }

    if (mediaFiles.length > 0) {
      await uploadMedia(supabase, report.id, user.id);
    }

    toast.success("রিপোর্ট সফলভাবে জমা হয়েছে!");
    router.push(`/report/${report.id}`);
  };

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
              className={`w-11 h-6 rounded-full transition-colors ${
                isEmergency ? "bg-red-500" : "bg-gray-200"
              }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full shadow mt-0.5 transition-transform ${
                  isEmergency ? "translate-x-5" : "translate-x-0.5"
                }`}
              />
            </div>
          </button>

          {/* Parent Category */}
          <Card className="border border-gray-200 shadow-sm">
            <CardHeader className="pb-3">
              <h2 className="font-semibold text-gray-800 text-sm">
                সমস্যার ধরন <span className="text-red-500">*</span>
              </h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {categories.map((cat) => {
                  const colors = colorMap[cat.color];
                  const isSelected = selectedParent === cat.value;
                  return (
                    <button
                      key={cat.value}
                      type="button"
                      onClick={() => setValue("parent_category", cat.value)}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all ${
                        isSelected
                          ? colors.selected
                          : `${colors.bg} ${colors.border} hover:opacity-80`
                      }`}
                    >
                      <span className="text-xl">{cat.emoji}</span>
                      <span
                        className={`text-xs font-medium leading-tight text-center ${
                          isSelected ? "text-white" : colors.text
                        }`}
                      >
                        {cat.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              {errors.parent_category && (
                <p className="text-xs text-red-500">
                  {errors.parent_category.message}
                </p>
              )}
              <input type="hidden" {...register("parent_category")} />

              {/* Sub Category */}
              {activeParent && (
                <div className="space-y-2">
                  <p className="text-xs font-medium text-gray-600">
                    {activeParent.label} এর উপ-বিভাগ:
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {activeParent.subCategories.map((sub) => {
                      const colors = colorMap[activeParent.color];
                      const isSelected = selectedCategory === sub.value;
                      return (
                        <button
                          key={sub.value}
                          type="button"
                          onClick={() => setValue("category", sub.value)}
                          className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border-2 transition-all text-left ${
                            isSelected
                              ? colors.selected
                              : `bg-white ${colors.border} hover:${colors.bg}`
                          }`}
                        >
                          <span className="text-base shrink-0">
                            {sub.emoji}
                          </span>
                          <span
                            className={`text-xs font-medium ${
                              isSelected ? "text-white" : colors.text
                            }`}
                          >
                            {sub.label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {errors.category && (
                    <p className="text-xs text-red-500">
                      {errors.category.message}
                    </p>
                  )}
                </div>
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
              <div className="flex items-center justify-between">
                <h2 className="font-semibold text-gray-800 text-sm">অবস্থান</h2>
                {profileLocation && (
                  <button
                    type="button"
                    onClick={applyProfileLocation}
                    className="text-xs text-green-600 hover:text-green-700 font-medium"
                  >
                    প্রোফাইলের ঠিকানা ব্যবহার করুন →
                  </button>
                )}
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* GPS */}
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

              {/* Division */}
              <div className="space-y-1.5">
                <Label className="text-sm text-gray-700">
                  বিভাগ <span className="text-red-500">*</span>
                </Label>
                <select
                  className="w-full h-11 rounded-md border border-gray-200 px-3 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  {...register("division")}
                >
                  <option value="">বিভাগ নির্বাচন করুন</option>
                  {divisions.map((d) => (
                    <option key={d.id} value={d.bn_name}>
                      {d.bn_name}
                    </option>
                  ))}
                </select>
                {errors.division && (
                  <p className="text-xs text-red-500">
                    {errors.division.message}
                  </p>
                )}
              </div>

              {/* District */}
              <div className="space-y-1.5">
                <Label className="text-sm text-gray-700">
                  জেলা <span className="text-red-500">*</span>
                </Label>
                <select
                  className="w-full h-11 rounded-md border border-gray-200 px-3 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  disabled={filteredDistricts.length === 0}
                  {...register("district")}
                >
                  <option value="">জেলা নির্বাচন করুন</option>
                  {filteredDistricts.map((d) => (
                    <option key={d.id} value={d.bn_name}>
                      {d.bn_name}
                    </option>
                  ))}
                </select>
                {errors.district && (
                  <p className="text-xs text-red-500">
                    {errors.district.message}
                  </p>
                )}
              </div>

              {/* Upazila */}
              <div className="space-y-1.5">
                <Label className="text-sm text-gray-700">
                  উপজেলা <span className="text-red-500">*</span>
                </Label>
                <select
                  className="w-full h-11 rounded-md border border-gray-200 px-3 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  disabled={filteredUpazilas.length === 0}
                  {...register("upazila")}
                >
                  <option value="">উপজেলা নির্বাচন করুন</option>
                  {filteredUpazilas.map((u) => (
                    <option key={u.id} value={u.bn_name}>
                      {u.bn_name}
                    </option>
                  ))}
                </select>
                {errors.upazila && (
                  <p className="text-xs text-red-500">
                    {errors.upazila.message}
                  </p>
                )}
              </div>

              {/* Union */}
              <div className="space-y-1.5">
                <Label className="text-sm text-gray-700">
                  ইউনিয়ন / ওয়ার্ড <span className="text-red-500">*</span>
                </Label>
                <select
                  className="w-full h-11 rounded-md border border-gray-200 px-3 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
                  disabled={filteredUnions.length === 0}
                  {...register("union_or_ward")}
                >
                  <option value="">ইউনিয়ন নির্বাচন করুন</option>
                  {filteredUnions.map((u) => (
                    <option key={u.id} value={u.bn_name}>
                      {u.bn_name}
                    </option>
                  ))}
                </select>
                {errors.union_or_ward && (
                  <p className="text-xs text-red-500">
                    {errors.union_or_ward.message}
                  </p>
                )}
              </div>

              {/* Address */}
              <div className="space-y-1.5">
                <Label className="text-sm text-gray-700">
                  বিস্তারিত ঠিকানা <span className="text-red-500">*</span>
                </Label>
                <Input
                  placeholder="রাস্তা, বাড়ি নম্বর বা নিকটবর্তী স্থান"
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
              {mediaFiles.length > 0 && (
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                  {mediaFiles.map((media, i) => (
                    <div
                      key={i}
                      className="relative aspect-square rounded-lg overflow-hidden border border-gray-200"
                    >
                      {media.type === "image" ? (
                        <Image
                          src={media.preview}
                          alt="preview"
                          fill
                          className="object-cover"
                          unoptimized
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
                  <p className="text-xs text-gray-400">সর্বোচ্চ ৫টি ফাইল</p>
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
                className={`font-medium text-sm ${
                  isAnonymous ? "text-purple-700" : "text-gray-700"
                }`}
              >
                পরিচয় গোপন রাখুন
              </p>
              <p className="text-xs text-gray-400 mt-0.5">
                আপনার নাম প্রকাশ করা হবে না
              </p>
            </div>
            <div
              className={`w-11 h-6 rounded-full transition-colors ${
                isAnonymous ? "bg-purple-500" : "bg-gray-200"
              }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full shadow mt-0.5 transition-transform ${
                  isAnonymous ? "translate-x-5" : "translate-x-0.5"
                }`}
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
