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

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";

const schema = z
  .object({
    password: z.string().min(6, "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে"),
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: "পাসওয়ার্ড মিলছে না",
    path: ["confirm_password"],
  });

type FormData = z.infer<typeof schema>;

export default function ResetPasswordPage() {
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormData) {
    setLoading(true);
    const supabase = createClient();

    const { error } = await supabase.auth.updateUser({
      password: data.password,
    });

    if (error) {
      toast.error("ব্যর্থ হয়েছে", { description: error.message });
      setLoading(false);
      return;
    }

    toast.success("পাসওয়ার্ড পরিবর্তন হয়েছে!", {
      description: "নতুন পাসওয়ার্ড দিয়ে প্রবেশ করুন।",
    });

    router.push("/login");
  }

  return (
    <Card className="w-full max-w-md shadow-sm border border-gray-200">
      <CardHeader className="space-y-1 pb-4">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-md bg-green-600 flex items-center justify-center">
            <span className="text-white text-sm font-bold">স</span>
          </div>
          <span className="text-sm font-semibold text-gray-700 tracking-wide">
            CGCP
          </span>
        </div>
        <h1 className="text-2xl font-semibold text-gray-900">
          নতুন পাসওয়ার্ড দিন
        </h1>
        <p className="text-sm text-gray-500">
          নিরাপদ নতুন পাসওয়ার্ড তৈরি করুন
        </p>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-sm text-gray-700">
              নতুন পাসওয়ার্ড
            </Label>
            <Input
              id="password"
              type="password"
              placeholder="নতুন পাসওয়ার্ড লিখুন"
              className="h-11"
              {...register("password")}
            />
            {errors.password && (
              <p className="text-xs text-red-500">{errors.password.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirm_password" className="text-sm text-gray-700">
              পাসওয়ার্ড নিশ্চিত করুন
            </Label>
            <Input
              id="confirm_password"
              type="password"
              placeholder="আবার পাসওয়ার্ড লিখুন"
              className="h-11"
              {...register("confirm_password")}
            />
            {errors.confirm_password && (
              <p className="text-xs text-red-500">
                {errors.confirm_password.message}
              </p>
            )}
          </div>

          <Button
            type="submit"
            className="w-full h-11 bg-green-600 hover:bg-green-700 text-white font-medium"
            disabled={loading}
          >
            {loading ? (
              <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              "পাসওয়ার্ড পরিবর্তন করুন"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
