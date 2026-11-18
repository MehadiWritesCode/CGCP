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
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/client";

const schema = z.object({
  email: z.string().email("সঠিক ইমেইল দিন"),
});

type FormData = z.infer<typeof schema>;

export default function ForgotPasswordPage() {
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormData) {
    setLoading(true);
    const supabase = createClient();

    const { error } = await supabase.auth.resetPasswordForEmail(data.email, {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/reset-password`,
    });

    if (error) {
      toast.error("ব্যর্থ হয়েছে", { description: error.message });
      setLoading(false);
      return;
    }

    setSent(true);
    setLoading(false);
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
          পাসওয়ার্ড পুনরুদ্ধার
        </h1>
        <p className="text-sm text-gray-500">
          আপনার ইমেইলে পুনরুদ্ধারের লিংক পাঠানো হবে
        </p>
      </CardHeader>

      <CardContent className="space-y-5">
        {sent ? (
          <div className="text-center space-y-4 py-4">
            <div className="w-14 h-14 rounded-full bg-green-50 border border-green-200 flex items-center justify-center mx-auto">
              <span className="text-2xl">📧</span>
            </div>
            <div>
              <p className="font-medium text-gray-800">ইমেইল পাঠানো হয়েছে!</p>
              <p className="text-sm text-gray-500 mt-1">
                আপনার ইমেইল চেক করুন এবং লিংকে ক্লিক করুন।
              </p>
            </div>
            <Link href="/login">
              <Button variant="outline" className="w-full h-11 text-sm mt-2">
                লগইন পেজে ফিরুন
              </Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-sm text-gray-700">
                ইমেইল
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="আপনার ইমেইল লিখুন"
                className="h-11"
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs text-red-500">{errors.email.message}</p>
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
                "লিংক পাঠান"
              )}
            </Button>

            <p className="text-center text-sm text-gray-500">
              মনে পড়েছে?{" "}
              <Link
                href="/login"
                className="text-green-600 font-medium hover:underline"
              >
                প্রবেশ করুন
              </Link>
            </p>
          </form>
        )}
      </CardContent>
    </Card>
  );
}
