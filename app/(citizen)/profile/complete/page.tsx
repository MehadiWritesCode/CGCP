"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import {
  getDivisions,
  getDistricts,
  getUpazilas,
  type Division,
  type District,
  type Upazila,
} from "@/data/location";

const schema = z.object({
  national_id: z.string().refine((v) => [10, 13, 17].includes(v.length), {
    message: "NID ১০, ১৩ বা ১৭ সংখ্যার হতে হবে",
  }),
  date_of_birth: z.string().min(1, "জন্ম তারিখ দিন"),
  gender: z.enum(["male", "female", "other"], {
    required_error: "লিঙ্গ নির্বাচন করুন",
  }),
  division: z.string().min(1, "বিভাগ নির্বাচন করুন"),
  district: z.string().min(1, "জেলা নির্বাচন করুন"),
  upazila: z.string().min(1, "উপজেলা নির্বাচন করুন"),
  thana: z.string().min(1, "থানা লিখুন"),
  village_or_area: z.string().optional(),
  road_or_house: z.string().optional(),
  postal_code: z
    .string()
    .regex(/^\d{4}$/, "পোস্টাল কোড ৪ সংখ্যার হতে হবে")
    .optional()
    .or(z.literal("")),
});

type FormData = z.infer<typeof schema>;

export default function ProfileCompletePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [divisions, setDivisions] = useState<Division[]>([]);
  const [districts, setDistricts] = useState<District[]>([]);
  const [upazilas, setUpazilas] = useState<Upazila[]>([]);
  const [filteredDistricts, setFilteredDistricts] = useState<District[]>([]);
  const [filteredUpazilas, setFilteredUpazilas] = useState<Upazila[]>([]);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const selectedDivision = watch("division");
  const selectedDistrict = watch("district");

  // Load location data
  useEffect(() => {
    Promise.all([getDivisions(), getDistricts(), getUpazilas()]).then(
      ([divs, dists, upaz]) => {
        setDivisions(divs);
        setDistricts(dists);
        setUpazilas(upaz);
      },
    );
  }, []);

  // Filter districts by division
  useEffect(() => {
    if (!selectedDivision) return;
    const div = divisions.find((d) => d.bn_name === selectedDivision);
    if (div) {
      setFilteredDistricts(districts.filter((d) => d.division_id === div.id));
      setFilteredUpazilas([]);
    }
  }, [selectedDivision, divisions, districts]);

  // Filter upazilas by district
  useEffect(() => {
    if (!selectedDistrict) return;
    const dist = districts.find((d) => d.bn_name === selectedDistrict);
    if (dist) {
      setFilteredUpazilas(upazilas.filter((u) => u.district_id === dist.id));
    }
  }, [selectedDistrict, districts, upazilas]);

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

    const { error } = await supabase
      .from("profiles")
      .update({
        national_id: data.national_id,
        date_of_birth: data.date_of_birth,
        gender: data.gender,
        division: data.division,
        district: data.district,
        upazila: data.upazila,
        thana: data.thana,
        village_or_area: data.village_or_area || null,
        road_or_house: data.road_or_house || null,
        postal_code: data.postal_code || null,
      })
      .eq("id", user.id);

    if (error) {
      toast.error("সংরক্ষণ ব্যর্থ হয়েছে", { description: error.message });
      setLoading(false);
      return;
    }

    toast.success("প্রোফাইল সম্পন্ন হয়েছে!");
    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <div className="w-8 h-8 rounded-md bg-green-600 flex items-center justify-center">
              <span className="text-white text-sm font-bold">স</span>
            </div>
            <span className="font-semibold text-gray-800">CGCP</span>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">
            প্রোফাইল সম্পন্ন করুন
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            সেবা পেতে নিচের তথ্যগুলো পূরণ করুন
          </p>
        </div>

        {/* Progress */}
        <div className="flex items-center gap-2 mb-6">
          <div className="flex-1 h-1.5 rounded-full bg-green-600" />
          <div className="flex-1 h-1.5 rounded-full bg-green-600" />
          <div className="flex-1 h-1.5 rounded-full bg-gray-200" />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* ব্যক্তিগত তথ্য */}
          <Card className="border border-gray-200 shadow-sm">
            <CardHeader className="pb-3">
              <h2 className="font-semibold text-gray-800">ব্যক্তিগত তথ্য</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* NID */}
              <div className="space-y-1.5">
                <Label className="text-sm text-gray-700">
                  জাতীয় পরিচয়পত্র নম্বর (NID)
                </Label>
                <Input
                  placeholder="১০, ১৩ বা ১৭ সংখ্যার NID"
                  className="h-11"
                  {...register("national_id")}
                />
                {errors.national_id && (
                  <p className="text-xs text-red-500">
                    {errors.national_id.message}
                  </p>
                )}
              </div>

              {/* DOB + Gender */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm text-gray-700">জন্ম তারিখ</Label>
                  <Input
                    type="date"
                    className="h-11"
                    {...register("date_of_birth")}
                  />
                  {errors.date_of_birth && (
                    <p className="text-xs text-red-500">
                      {errors.date_of_birth.message}
                    </p>
                  )}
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
                  {errors.gender && (
                    <p className="text-xs text-red-500">
                      {errors.gender.message}
                    </p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* ঠিকানা */}
          <Card className="border border-gray-200 shadow-sm">
            <CardHeader className="pb-3">
              <h2 className="font-semibold text-gray-800">স্থায়ী ঠিকানা</h2>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Division */}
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
                {errors.division && (
                  <p className="text-xs text-red-500">
                    {errors.division.message}
                  </p>
                )}
              </div>

              {/* District */}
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
                {errors.district && (
                  <p className="text-xs text-red-500">
                    {errors.district.message}
                  </p>
                )}
              </div>

              {/* Upazila */}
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
                {errors.upazila && (
                  <p className="text-xs text-red-500">
                    {errors.upazila.message}
                  </p>
                )}
              </div>

              {/* Thana */}
              <div className="space-y-1.5">
                <Label className="text-sm text-gray-700">থানা</Label>
                <Input
                  placeholder="থানার নাম লিখুন"
                  className="h-11"
                  {...register("thana")}
                />
                {errors.thana && (
                  <p className="text-xs text-red-500">{errors.thana.message}</p>
                )}
              </div>

              {/* Village + Road */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm text-gray-700">
                    গ্রাম / এলাকা{" "}
                    <span className="text-gray-400">(ঐচ্ছিক)</span>
                  </Label>
                  <Input
                    placeholder="গ্রাম বা এলাকার নাম"
                    className="h-11"
                    {...register("village_or_area")}
                  />
                </div>

                <div className="space-y-1.5">
                  <Label className="text-sm text-gray-700">
                    রাস্তা / বাসা{" "}
                    <span className="text-gray-400">(ঐচ্ছিক)</span>
                  </Label>
                  <Input
                    placeholder="রাস্তা বা বাসা নম্বর"
                    className="h-11"
                    {...register("road_or_house")}
                  />
                </div>
              </div>

              {/* Postal Code */}
              <div className="space-y-1.5">
                <Label className="text-sm text-gray-700">
                  পোস্টাল কোড <span className="text-gray-400">(ঐচ্ছিক)</span>
                </Label>
                <Input
                  placeholder="৪ সংখ্যার পোস্টাল কোড"
                  className="h-11 w-40"
                  maxLength={4}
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

          <Button
            type="submit"
            className="w-full h-12 bg-green-600 hover:bg-green-700 text-white font-medium text-base"
            disabled={loading}
          >
            {loading ? (
              <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              "সংরক্ষণ করুন ও এগিয়ে যান →"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
