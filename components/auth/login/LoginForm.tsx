// components/auth/login/LoginForm.tsx
"use client";

import { useState } from "react";
import Link from "next/link";
import { useForm, type SubmitHandler, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { loginSchema, type LoginFormData } from "@/lib/schemas/auth/login";
import { PasswordField } from "./PasswordField";
import { GoogleButton } from "./GoogleButton";
import { loginWithEmail } from "@/app/(auth)/login/actions";

export function LoginForm() {
  const [loading, setLoading] = useState(false);
  const [serverBlocked, setServerBlocked] = useState(false);
  const [serverRemaining, setServerRemaining] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema) as Resolver<LoginFormData>,
    defaultValues: { rememberMe: false },
  });

  // Client-side attempt tracking
  const [clientAttempts, setClientAttempts] = useState(0);
  const isBlocked = serverBlocked || clientAttempts >= 5;

  const onSubmit: SubmitHandler<LoginFormData> = async (data) => {
    if (isBlocked) {
      toast.error("অনেকবার চেষ্টা করা হয়েছে", {
        description: "কিছুক্ষণ পরে আবার চেষ্টা করুন",
      });
      return;
    }

    setLoading(true);

    const fd = new globalThis.FormData();
    fd.append("email", data.email);
    fd.append("password", data.password);
    if (data.rememberMe) fd.append("rememberMe", "on");

    const result = await loginWithEmail(fd);

    if (result?.blocked) {
      setServerBlocked(true);
      toast.error("অনেকবার ভুল চেষ্টা", {
        description: result.error,
      });
    } else if (result?.fieldError) {
      setClientAttempts((p) => p + 1);
      if (result.fieldError.email) {
        setError("email", { type: "server", message: result.fieldError.email });
      }
      if (result.fieldError.password) {
        setError("password", {
          type: "server",
          message: result.fieldError.password,
        });
      }
      if (result.remaining !== undefined) {
        setServerRemaining(result.remaining);
      }
    } else if (result?.error) {
      toast.error("লগইন ব্যর্থ হয়েছে", { description: result.error });
    }

    setLoading(false);
  };

  const effectiveRemaining =
    serverRemaining !== null
      ? serverRemaining
      : Math.max(0, 5 - clientAttempts);

  return (
    <div className="space-y-5">
      {/* Rate limit banners */}
      {!isBlocked && clientAttempts >= 3 && (
        <div
          className="rounded-lg bg-yellow-50 border border-yellow-200 px-3 py-2.5 text-xs text-yellow-700"
          role="alert"
        >
          ⚠️ আর {effectiveRemaining}টি চেষ্টা বাকি আছে। এরপর সাময়িকভাবে লক হয়ে
          যাবে।
        </div>
      )}
      {isBlocked && (
        <div
          className="rounded-lg bg-red-50 border border-red-200 px-3 py-2.5 text-xs text-red-700"
          role="alert"
        >
          🔒 অনেকবার ভুল চেষ্টার কারণে সাময়িকভাবে বন্ধ।{" "}
          <Link href="/forgot-password" className="font-medium underline">
            পাসওয়ার্ড রিসেট করুন
          </Link>
        </div>
      )}

      <GoogleButton disabled={isBlocked} />

      {/* Divider */}
      <div className="relative" role="separator">
        <div className="absolute inset-0 flex items-center">
          <span className="w-full border-t border-gray-200" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="bg-white px-2 text-gray-400">অথবা ইমেইল দিয়ে</span>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {/* Email */}
        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-sm text-gray-700">
            ইমেইল
          </Label>
          <Input
            id="email"
            type="email"
            placeholder="আপনার ইমেইল লিখুন"
            className="h-12"
            autoComplete="email"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "email-error" : undefined}
            disabled={loading || isBlocked}
            {...register("email")}
          />
          {errors.email && (
            <p id="email-error" className="text-xs text-red-500" role="alert">
              {errors.email.message}
            </p>
          )}
        </div>

        {/* Password */}
        <PasswordField
          register={register}
          errors={errors}
          disabled={loading || isBlocked}
        />

        {/* Remember Me */}
        <div className="flex items-center gap-2">
          <input
            id="rememberMe"
            type="checkbox"
            className="w-4 h-4 rounded border-gray-300 text-green-600 focus:ring-green-500 cursor-pointer"
            disabled={loading || isBlocked}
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
          className="w-full h-12 bg-green-600 hover:bg-green-700 text-white font-medium"
          disabled={loading || isBlocked}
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

      <p className="text-center text-sm text-gray-500">
        অ্যাকাউন্ট নেই?{" "}
        <Link
          href="/register"
          className="text-green-600 font-medium hover:underline"
        >
          নিবন্ধন করুন
        </Link>
      </p>
    </div>
  );
}
