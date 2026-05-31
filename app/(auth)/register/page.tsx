"use client";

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
import { useRouter } from "next/navigation";

const schema = z
  .object({
    full_name: z.string().min(2, "নাম কমপক্ষে ২ অক্ষরের হতে হবে").max(100),
    email: z.string().email("সঠিক ইমেইল দিন"),
    phone: z
      .string()
      .regex(/^(\+880|880|0)?1[3-9]\d{8}$/, "সঠিক বাংলাদেশি নম্বর দিন"),
    password: z.string().min(6, "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে"),
    confirm_password: z.string(),
  })
  .refine((d) => d.password === d.confirm_password, {
    message: "পাসওয়ার্ড মিলছে না",
    path: ["confirm_password"],
  });

type FormData = z.infer<typeof schema>;

export default function RegisterPage() {
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const router = useRouter();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  async function onSubmit(data: FormData) {
    setLoading(true);
    const supabase = createClient();

    const { error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          full_name: data.full_name,
          phone: data.phone,
        },
      },
    });

    if (error) {
      toast.error("নিবন্ধন ব্যর্থ হয়েছে", { description: error.message });
      setLoading(false);
      return;
    }

    toast.success("নিবন্ধন সফল হয়েছে!", {
      description: "আপনার ইমেইলে যাচাইকরণ লিংক পাঠানো হয়েছে।",
    });

    router.push("/login");
    setLoading(false);
  }

  async function handleGoogle() {
    setGoogleLoading(true);
    const supabase = createClient();

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
      },
    });

    if (error) {
      toast.error("Google নিবন্ধন ব্যর্থ হয়েছে");
      setGoogleLoading(false);
      return;
    }

    if (data.url) window.location.href = data.url;
  }

  return (
    <div className="w-full max-w-md">
      <Card className="w-full shadow-none border-0 sm:border sm:border-gray-200 sm:shadow-sm rounded-none sm:rounded-xl">
        <CardHeader className="space-y-1 pb-4 pt-6 px-5 sm:px-6">
          <h1 className="text-2xl font-semibold text-gray-900">নিবন্ধন করুন</h1>
          <p className="text-sm text-gray-500">নতুন অ্যাকাউন্ট তৈরি করুন</p>
        </CardHeader>

        <CardContent className="px-5 sm:px-6 pb-6 space-y-5">
          {/* Google Button */}
          <Button
            type="button"
            variant="outline"
            className="w-full gap-2 h-11 text-sm font-medium"
            onClick={handleGoogle}
            disabled={googleLoading}
          >
            {googleLoading ? (
              <span className="h-4 w-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
            )}
            Google দিয়ে নিবন্ধন করুন
          </Button>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-gray-200" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-2 text-gray-400">
                অথবা ইমেইল দিয়ে
              </span>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="full_name" className="text-sm text-gray-700">
                পূর্ণ নাম
              </Label>
              <Input
                id="full_name"
                placeholder="আপনার পূর্ণ নাম লিখুন"
                className="h-11"
                {...register("full_name")}
              />
              {errors.full_name && (
                <p className="text-xs text-red-500">
                  {errors.full_name.message}
                </p>
              )}
            </div>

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

            <div className="space-y-1.5">
              <Label htmlFor="phone" className="text-sm text-gray-700">
                মোবাইল নম্বর
              </Label>
              <Input
                id="phone"
                type="tel"
                placeholder="01XXXXXXXXX"
                className="h-11"
                {...register("phone")}
              />
              {errors.phone && (
                <p className="text-xs text-red-500">{errors.phone.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-sm text-gray-700">
                পাসওয়ার্ড
              </Label>
              <Input
                id="password"
                type="password"
                placeholder="পাসওয়ার্ড লিখুন"
                className="h-11"
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs text-red-500">
                  {errors.password.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="confirm_password"
                className="text-sm text-gray-700"
              >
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
                "নিবন্ধন করুন"
              )}
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500">
            ইতিমধ্যে অ্যাকাউন্ট আছে?{" "}
            <Link
              href="/login"
              className="text-green-600 font-medium hover:underline"
            >
              প্রবেশ করুন
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
