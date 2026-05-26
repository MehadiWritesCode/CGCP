"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, type SubmitHandler, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { loginWithEmail, loginWithGoogle } from "../actions/login";

// ✅ Fix: Renamed from FormData to avoid conflict with browser built-in FormData
const schema = z.object({
  email: z.string().email("সঠিক ইমেইল দিন"),
  password: z.string().min(6, "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে"),
  rememberMe: z.boolean().default(false),
});

type LoginFormData = z.infer<typeof schema>;

export default function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  // ✅ Fix: Password show/hide toggle
  const [showPassword, setShowPassword] = useState(false);
  // ✅ Fix: Track too many attempts
  const [attemptCount, setAttemptCount] = useState(0);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(schema) as Resolver<LoginFormData>,
    defaultValues: {
      rememberMe: false,
    },
  });

  const onSubmit: SubmitHandler<LoginFormData> = async (data) => {
    // ✅ Fix: Rate limiting UI feedback
    if (attemptCount >= 5) {
      toast.error("অনেকবার চেষ্টা করা হয়েছে", {
        description: "কিছুক্ষণ পরে আবার চেষ্টা করুন",
      });
      return;
    }

    setLoading(true);

    // ✅ Fix: Use native FormData without naming conflict
    const fd = new globalThis.FormData();
    fd.append("email", data.email);
    fd.append("password", data.password);

    const result = await loginWithEmail(fd);

    if (result?.error) {
      setAttemptCount((prev) => prev + 1);

      // ✅ Fix: Field-level errors instead of just toast, password NOT cleared
      if (
        result.error.toLowerCase().includes("password") ||
        result.error.toLowerCase().includes("invalid")
      ) {
        setError("password", {
          type: "server",
          message: "ইমেইল বা পাসওয়ার্ড সঠিক নয়",
        });
      } else {
        toast.error("লগইন ব্যর্থ হয়েছে", { description: result.error });
      }
    }

    setLoading(false);
  };

  async function handleGoogle() {
    setGoogleLoading(true);
    const result = await loginWithGoogle();
    if (result?.error) {
      toast.error("Google লগইন ব্যর্থ হয়েছে", {
        description: result.error,
      });
      setGoogleLoading(false);
    }
  }

  return (
    <Card className="w-full max-w-md shadow-sm border border-gray-200">
      <CardHeader className="space-y-1 pb-4">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-md bg-green-600 flex items-center justify-center">
            <span className="text-white text-sm font-bold">স</span>
          </div>
          <span className="text-sm font-semibold text-gray-700 tracking-wide">
            CGCP
          </span>
        </div>
        <h1 className="text-2xl font-semibold text-gray-900">স্বাগতম</h1>
        <p className="text-sm text-gray-500">আপনার অ্যাকাউন্টে প্রবেশ করুন</p>
      </CardHeader>

      <CardContent className="space-y-5">
        {/* ✅ Fix: Rate limit warning banner */}
        {attemptCount >= 3 && attemptCount < 5 && (
          <div className="rounded-lg bg-yellow-50 border border-yellow-200 px-3 py-2.5 text-xs text-yellow-700">
            ⚠️ আর {5 - attemptCount}টি চেষ্টা বাকি আছে। এরপর সাময়িকভাবে লক হয়ে
            যাবে।
          </div>
        )}
        {attemptCount >= 5 && (
          <div className="rounded-lg bg-red-50 border border-red-200 px-3 py-2.5 text-xs text-red-700">
            🔒 অনেকবার ভুল চেষ্টার কারণে সাময়িকভাবে বন্ধ। পাসওয়ার্ড রিসেট
            করুন।
          </div>
        )}

        {/* Google Button */}
        <Button
          type="button"
          variant="outline"
          className="w-full gap-2 h-11 text-sm font-medium"
          onClick={handleGoogle}
          disabled={googleLoading || attemptCount >= 5}
          aria-busy={googleLoading}
        >
          {googleLoading ? (
            <Loader2 className="h-4 w-4 animate-spin text-gray-400" />
          ) : (
            <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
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
          Google দিয়ে প্রবেশ করুন
        </Button>

        {/* Divider */}
        <div className="relative" role="separator">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-gray-200" />
          </div>
          <div className="relative flex justify-center text-xs">
            <span className="bg-white px-2 text-gray-400">
              অথবা ইমেইল দিয়ে
            </span>
          </div>
        </div>

        {/* Email/Password Form */}
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-4"
          noValidate
        >
          {/* Email */}
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-sm text-gray-700">
              ইমেইল
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="আপনার ইমেইল লিখুন"
              className="h-11"
              autoComplete="email"
              // ✅ Fix: aria attributes for accessibility
              aria-invalid={!!errors.email}
              aria-describedby={errors.email ? "email-error" : undefined}
              disabled={loading || attemptCount >= 5}
              {...register("email")}
            />
            {errors.email && (
              <p id="email-error" className="text-xs text-red-500" role="alert">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Password */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="password" className="text-sm text-gray-700">
                পাসওয়ার্ড
              </Label>
              <Link
                href="/forgot-password"
                className="text-xs text-green-600 hover:underline"
              >
                পাসওয়ার্ড ভুলে গেছেন?
              </Link>
            </div>

            {/* ✅ Fix: Password show/hide toggle */}
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="পাসওয়ার্ড লিখুন"
                className="h-11 pr-11"
                autoComplete="current-password"
                aria-invalid={!!errors.password}
                aria-describedby={
                  errors.password ? "password-error" : undefined
                }
                disabled={loading || attemptCount >= 5}
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                aria-label={
                  showPassword ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"
                }
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>

            {errors.password && (
              <p
                id="password-error"
                className="text-xs text-red-500"
                role="alert"
              >
                {errors.password.message}
              </p>
            )}
          </div>

          {/* ✅ Fix: Remember Me */}
          <div className="flex items-center gap-2">
            <input
              id="rememberMe"
              type="checkbox"
              className="w-4 h-4 rounded border-gray-300 text-green-600 focus:ring-green-500 cursor-pointer"
              {...register("rememberMe")}
            />
            <Label
              htmlFor="rememberMe"
              className="text-sm text-gray-600 cursor-pointer select-none"
            >
              আমাকে মনে রাখুন
            </Label>
          </div>

          <Button
            type="submit"
            className="w-full h-11 bg-green-600 hover:bg-green-700 text-white font-medium"
            disabled={loading || attemptCount >= 5}
            aria-busy={loading}
          >
            {loading ? (
              <span className="flex items-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                প্রবেশ করা হচ্ছে...
              </span>
            ) : (
              "প্রবেশ করুন"
            )}
          </Button>
        </form>

        {/* Register link */}
        <p className="text-center text-sm text-gray-500">
          অ্যাকাউন্ট নেই?{" "}
          <Link
            href="/register"
            className="text-green-600 font-medium hover:underline"
          >
            নিবন্ধন করুন
          </Link>
        </p>
      </CardContent>
    </Card>
  );
}
