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
import { useForm, type SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Turnstile } from "@marsidev/react-turnstile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  registerWithEmail,
  registerWithGoogle,
} from "@/app/(auth)/register/actions";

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

export function RegisterForm() {
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  // Incrementing this key forces Turnstile to remount (reset)
  const [captchaKey, setCaptchaKey] = useState(0);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormData>({ resolver: zodResolver(schema) });

  const resetCaptcha = () => {
    setCaptchaKey((k) => k + 1);
    setCaptchaToken(null);
  };

  const onSubmit: SubmitHandler<FormData> = async (data) => {
    // Guard: captcha must be solved before submitting
    if (!captchaToken) {
      toast.error("ক্যাপচা সম্পন্ন করুন");
      return;
    }

    setLoading(true);

    const fd = new globalThis.FormData();
    fd.append("full_name", data.full_name);
    fd.append("email", data.email);
    fd.append("phone", data.phone);
    fd.append("password", data.password);
    fd.append("confirm_password", data.confirm_password);
    // Append turnstile token so the server action can verify it
    fd.append("cf-turnstile-response", captchaToken);

    const result = await registerWithEmail(fd);

    if (result?.fieldError) {
      // Map server-side field errors back into react-hook-form
      Object.entries(result.fieldError).forEach(([key, msg]) => {
        if (msg)
          setError(key as keyof FormData, { type: "server", message: msg });
      });
      resetCaptcha();
    } else if (result?.error) {
      toast.error("নিবন্ধন ব্যর্থ হয়েছে", { description: result.error });
      resetCaptcha();
    } else {
      setSubmitted(true);
    }

    setLoading(false);
  };

  const handleGoogle = async () => {
    setGoogleLoading(true);
    const result = await registerWithGoogle();
    if (result?.error) {
      toast.error("Google নিবন্ধন ব্যর্থ হয়েছে", {
        description: result.error,
      });
      setGoogleLoading(false);
    }
  };

  // Show success screen after successful registration
  if (submitted) {
    return (
      <div className="text-center space-y-3 py-4">
        <div className="text-4xl">✅</div>
        <h2 className="text-lg font-semibold text-gray-900">
          নিবন্ধন সম্পন্ন হয়েছে
        </h2>
        <p className="text-sm text-gray-500">
          আপনার ইমেইলে একটি যাচাইকরণ লিংক পাঠানো হয়েছে। লিংকে ক্লিক করে
          অ্যাকাউন্ট সক্রিয় করুন।
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Google OAuth button */}
      <Button
        type="button"
        variant="outline"
        className="w-full gap-2 h-11 text-sm font-medium"
        onClick={handleGoogle}
        disabled={googleLoading}
      >
        {googleLoading ? (
          <Loader2 className="h-4 w-4 animate-spin" />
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
          <span className="bg-white px-2 text-gray-400">অথবা ইমেইল দিয়ে</span>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {[
          {
            id: "full_name",
            label: "পূর্ণ নাম",
            type: "text",
            placeholder: "আপনার পূর্ণ নাম লিখুন",
          },
          {
            id: "email",
            label: "ইমেইল",
            type: "email",
            placeholder: "আপনার ইমেইল লিখুন",
          },
          {
            id: "phone",
            label: "মোবাইল নম্বর",
            type: "tel",
            placeholder: "01XXXXXXXXX",
          },
          {
            id: "password",
            label: "পাসওয়ার্ড",
            type: "password",
            placeholder: "পাসওয়ার্ড লিখুন",
          },
          {
            id: "confirm_password",
            label: "পাসওয়ার্ড নিশ্চিত করুন",
            type: "password",
            placeholder: "আবার পাসওয়ার্ড লিখুন",
          },
        ].map(({ id, label, type, placeholder }) => (
          <div key={id} className="space-y-1.5">
            <Label htmlFor={id} className="text-sm text-gray-700">
              {label}
            </Label>
            <Input
              id={id}
              type={type}
              placeholder={placeholder}
              className="h-11"
              disabled={loading}
              {...register(id as keyof FormData)}
            />
            {errors[id as keyof FormData] && (
              <p className="text-xs text-red-500" role="alert">
                {errors[id as keyof FormData]?.message}
              </p>
            )}
          </div>
        ))}

        {/* Turnstile widget — key change triggers remount/reset */}
        <Turnstile
          key={captchaKey}
          siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
          onSuccess={(token) => setCaptchaToken(token)}
          onExpire={() => setCaptchaToken(null)}
          onError={() => {
            setCaptchaToken(null);
            toast.error("ক্যাপচা লোড ব্যর্থ হয়েছে। পেজ রিফ্রেশ করুন।");
          }}
          options={{ language: "auto" }}
        />

        {/* Disabled until captcha is solved */}
        <Button
          type="submit"
          className="w-full h-11 bg-green-600 hover:bg-green-700 text-white font-medium"
          disabled={loading || !captchaToken}
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              নিবন্ধন হচ্ছে...
            </span>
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
    </div>
  );
}
