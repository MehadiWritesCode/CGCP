"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { Topbar } from "@/components/layout/citizen/Topbar";
import { Loader2, Camera } from "lucide-react";
import {
  divisions,
  districts,
  upazilas,
  unions,
  type District,
  type Upazila,
  type Union,
} from "@/data/location";

interface ProfileData {
  id: string;
  full_name: string;
  email: string;
  phone: string | null;
  date_of_birth: string | null;
  gender: string | null;
  national_id: string | null;
  division: string | null;
  district: string | null;
  upazila: string | null;
  union_or_ward: string | null;
  village_or_area: string | null;
  road_or_house: string | null;
  postal_code: string | null;
  avatar_url: string | null;
  is_verified: boolean;
  total_reports: number;
  created_at: string;
}

const schema = z.object({
  full_name: z.string().min(2, "নাম কমপক্ষে ২ অক্ষরের হতে হবে"),
  phone: z
    .string()
    .regex(/^(\+880|880|0)?1[3-9]\d{8}$/, "সঠিক বাংলাদেশি নম্বর দিন")
    .optional()
    .or(z.literal("")),
  date_of_birth: z.string().optional(),
  gender: z.string().optional(),
  division: z.string().optional(),
  district: z.string().optional(),
  upazila: z.string().optional(),
  union_or_ward: z.string().optional(),
  village_or_area: z.string().optional(),
  road_or_house: z.string().optional(),
  postal_code: z
    .string()
    .regex(/^\d{4}$/, "পোস্টাল কোড ৪ সংখ্যার হতে হবে")
    .optional()
    .or(z.literal("")),
});

type FormData = z.infer<typeof schema>;

export default function ProfilePage() {
  const [loading, setLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [filteredDistricts, setFilteredDistricts] = useState<District[]>([]);
  const [filteredUpazilas, setFilteredUpazilas] = useState<Upazila[]>([]);
  const [filteredUnions, setFilteredUnions] = useState<Union[]>([]);

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const selectedDivision = watch("division");
  const selectedDistrict = watch("district");
  const selectedUpazila = watch("upazila");

  // Load profile
  useEffect(() => {
    async function loadProfile() {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        window.location.href = "/login";
        return;
      }

      const { data } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .single();

      if (data) {
        setProfile(data);
        reset({
          full_name: data.full_name ?? "",
          phone: data.phone ?? "",
          date_of_birth: data.date_of_birth ?? "",
          gender: data.gender ?? "",
          division: data.division ?? "",
          district: data.district ?? "",
          upazila: data.upazila ?? "",
          union_or_ward: data.union_or_ward ?? "",
          village_or_area: data.village_or_area ?? "",
          road_or_house: data.road_or_house ?? "",
          postal_code: data.postal_code ?? "",
        });

        // Pre-filter location dropdowns
        if (data.division) {
          const div = divisions.find((d) => d.bn_name === data.division);
          if (div) {
            const dists = districts.filter((d) => d.division_id === div.id);
            setFilteredDistricts(dists);
            if (data.district) {
              const dist = dists.find((d) => d.bn_name === data.district);
              if (dist) {
                const upaz = upazilas.filter((u) => u.district_id === dist.id);
                setFilteredUpazilas(upaz);
                if (data.upazila) {
                  const upazItem = upaz.find((u) => u.bn_name === data.upazila);
                  if (upazItem) {
                    setFilteredUnions(
                      unions.filter((u) => u.upazilla_id === upazItem.id),
                    );
                  }
                }
              }
            }
          }
        }
      }
      setPageLoading(false);
    }
    loadProfile();
  }, [reset]);

  useEffect(() => {
    if (!selectedDivision) return;
    const div = divisions.find((d) => d.bn_name === selectedDivision);
    if (div) {
      setFilteredDistricts(districts.filter((d) => d.division_id === div.id));
      setFilteredUpazilas([]);
      setFilteredUnions([]);
    }
  }, [selectedDivision]);

  useEffect(() => {
    if (!selectedDistrict) return;
    const dist = districts.find((d) => d.bn_name === selectedDistrict);
    if (dist) {
      setFilteredUpazilas(upazilas.filter((u) => u.district_id === dist.id));
      setFilteredUnions([]);
    }
  }, [selectedDistrict]);

  useEffect(() => {
    if (!selectedUpazila) return;
    const upaz = upazilas.find((u) => u.bn_name === selectedUpazila);
    if (upaz) {
      setFilteredUnions(unions.filter((u) => u.upazilla_id === upaz.id));
    }
  }, [selectedUpazila]);

  async function onSubmit(data: FormData) {
    setLoading(true);
    const supabase = createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase
      .from("profiles")
      .update({
        full_name: data.full_name,
        phone: data.phone || null,
        date_of_birth: data.date_of_birth || null,
        gender: (data.gender as "male" | "female" | "other") || null,
        division: data.division || null,
        district: data.district || null,
        upazila: data.upazila || null,
        union_or_ward: data.union_or_ward || null,
        village_or_area: data.village_or_area || null,
        road_or_house: data.road_or_house || null,
        postal_code: data.postal_code || null,
      })
      .eq("id", user.id);

    if (error) {
      toast.error("আপডেট ব্যর্থ হয়েছে", { description: error.message });
    } else {
      toast.success("প্রোফাইল আপডেট হয়েছে!");
    }
    setLoading(false);
  }

  if (pageLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-6 h-6 animate-spin text-green-600" />
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen pb-20 md:pb-0">
      <Topbar title="প্রোফাইল" userName={profile?.full_name} />

      <main className="flex-1 px-4 md:px-6 py-6 max-w-2xl w-full mx-auto space-y-5">
        {/* Avatar */}
        <div className="bg-white rounded-xl border border-gray-100 p-6 flex items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
              {profile?.avatar_url ? (
                <img
                  src={profile.avatar_url}
                  alt=""
                  className="w-16 h-16 rounded-full object-cover"
                />
              ) : (
                <span className="text-2xl font-bold text-green-700">
                  {profile?.full_name?.charAt(0).toUpperCase()}
                </span>
              )}
            </div>
            <button className="absolute bottom-0 right-0 w-6 h-6 bg-green-600 rounded-full flex items-center justify-center">
              <Camera className="w-3.5 h-3.5 text-white" />
            </button>
          </div>
          <div>
            <p className="font-semibold text-gray-900">{profile?.full_name}</p>
            <p className="text-sm text-gray-500">{profile?.email}</p>
            <div className="flex items-center gap-2 mt-1">
              {profile?.is_verified && (
                <span className="text-xs bg-blue-50 text-blue-600 px-2 py-0.5 rounded-full">
                  ✓ যাচাইকৃত
                </span>
              )}
              <span className="text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-full">
                নাগরিক
              </span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
          {/* ব্যক্তিগত তথ্য */}
          <Card className="border border-gray-200 shadow-sm">
            <CardHeader className="pb-3">
              <h2 className="font-semibold text-gray-800 text-sm">
                ব্যক্তিগত তথ্য
              </h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-sm text-gray-700">পূর্ণ নাম</Label>
                <Input className="h-11" {...register("full_name")} />
                {errors.full_name && (
                  <p className="text-xs text-red-500">
                    {errors.full_name.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm text-gray-700">ইমেইল</Label>
                <Input
                  value={profile?.email ?? ""}
                  disabled
                  className="h-11 bg-gray-50 text-gray-400"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm text-gray-700">মোবাইল নম্বর</Label>
                <Input
                  className="h-11"
                  placeholder="01XXXXXXXXX"
                  {...register("phone")}
                />
                {errors.phone && (
                  <p className="text-xs text-red-500">{errors.phone.message}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm text-gray-700">জন্ম তারিখ</Label>
                  <Input
                    type="date"
                    className="h-11"
                    {...register("date_of_birth")}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm text-gray-700">লিঙ্গ</Label>
                  <select
                    className="w-full h-11 rounded-md border border-gray-200 px-3 text-sm text-gray-800 bg-white focus:outline-none focus:ring-2 focus:ring-green-500"
                    {...register("gender")}
                  >
                    <option value="">নির্বাচন করুন</option>
                    <option value="male">পুরুষ</option>
                    <option value="female">মহিলা</option>
                    <option value="other">অন্যান্য</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm text-gray-700">NID নম্বর</Label>
                <Input
                  value={profile?.national_id ?? ""}
                  disabled
                  className="h-11 bg-gray-50 text-gray-400"
                />
                <p className="text-xs text-gray-400">
                  NID পরিবর্তন করা যাবে না
                </p>
              </div>
            </CardContent>
          </Card>

          {/* ঠিকানা */}
          <Card className="border border-gray-200 shadow-sm">
            <CardHeader className="pb-3">
              <h2 className="font-semibold text-gray-800 text-sm">ঠিকানা</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-sm text-gray-700">বিভাগ</Label>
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
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm text-gray-700">জেলা</Label>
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
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm text-gray-700">উপজেলা</Label>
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
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm text-gray-700">
                  ইউনিয়ন / ওয়ার্ড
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
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm text-gray-700">
                    গ্রাম / এলাকা{" "}
                    <span className="text-gray-400">(ঐচ্ছিক)</span>
                  </Label>
                  <Input
                    className="h-11"
                    placeholder="গ্রাম বা এলাকা"
                    {...register("village_or_area")}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label className="text-sm text-gray-700">
                    রাস্তা / বাসা{" "}
                    <span className="text-gray-400">(ঐচ্ছিক)</span>
                  </Label>
                  <Input
                    className="h-11"
                    placeholder="রাস্তা বা বাসা নম্বর"
                    {...register("road_or_house")}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm text-gray-700">
                  পোস্টাল কোড <span className="text-gray-400">(ঐচ্ছিক)</span>
                </Label>
                <Input
                  className="h-11 w-40"
                  maxLength={4}
                  placeholder="৪ সংখ্যার কোড"
                  {...register("postal_code")}
                />
                {errors.postal_code && (
                  <p className="text-xs text-red-500">
                    {errors.postal_code.message}
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Stats */}
          <Card className="border border-gray-100 shadow-sm">
            <CardContent className="pt-4">
              <div className="grid grid-cols-2 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {profile?.total_reports ?? 0}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">মোট রিপোর্ট</p>
                </div>
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {profile?.created_at
                      ? new Date(profile.created_at).toLocaleDateString(
                          "bn-BD",
                          { year: "numeric", month: "long" },
                        )
                      : "-"}
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">যোগদানের তারিখ</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Button
            type="submit"
            className="w-full h-12 bg-green-600 hover:bg-green-700 text-white font-medium"
            disabled={loading}
          >
            {loading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              "প্রোফাইল আপডেট করুন"
            )}
          </Button>
        </form>
      </main>
    </div>
  );
}
