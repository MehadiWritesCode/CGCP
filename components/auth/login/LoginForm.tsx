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

// components/auth/login/LoginForm.tsx
"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useForm, type SubmitHandler, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Turnstile } from "@marsidev/react-turnstile";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createLoginSchema, type LoginFormData } from "@/lib/schemas/auth/login";
import { useT } from "@/lib/i18n/client";
import { PasswordField } from "./PasswordField";
import { GoogleButton } from "./GoogleButton";
import { loginWithEmail } from "@/app/(auth)/login/actions";

export function LoginForm() {
  const t = useT();
  const loginSchema = useMemo(() => createLoginSchema(t), [t]);
  const [loading, setLoading] = useState(false);
  const [serverBlocked, setServerBlocked] = useState(false);
  const [serverRemaining, setServerRemaining] = useState<number | null>(null);
  const [clientAttempts, setClientAttempts] = useState(0);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  // Incrementing this key forces Turnstile to remount (reset)
  const [captchaKey, setCaptchaKey] = useState(0);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema) as Resolver<LoginFormData>,
    defaultValues: { rememberMe: false },
  });

  const isBlocked = serverBlocked || clientAttempts >= 5;

  const resetCaptcha = () => {
    setCaptchaKey((k) => k + 1);
    setCaptchaToken(null);
  };

  const onSubmit: SubmitHandler<LoginFormData> = async (data) => {
    if (isBlocked) {
      toast.error(t("login.tooMany"), {
        description: t("login.tryLater"),
      });
      return;
    }

    // Guard: captcha must be solved before submitting
    if (!captchaToken) {
      toast.error(t("auth.captchaRequired"));
      return;
    }

    setLoading(true);

    const fd = new globalThis.FormData();
    fd.append("email", data.email);
    fd.append("password", data.password);
    if (data.rememberMe) fd.append("rememberMe", "on");
    // Append turnstile token so the server action can verify it
    fd.append("cf-turnstile-response", captchaToken);

    const result = await loginWithEmail(fd);

    if (result?.blocked) {
      setServerBlocked(true);
      toast.error(t("login.tooManyWrong"), { description: result.error });
      resetCaptcha();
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
      // Reset captcha after every failed attempt
      resetCaptcha();
    } else if (result?.error) {
      toast.error(t("login.failed"), { description: result.error });
      resetCaptcha();
    }

    setLoading(false);
  };

  const effectiveRemaining =
    serverRemaining !== null
      ? serverRemaining
      : Math.max(0, 5 - clientAttempts);

  return (
    <div className="space-y-5">
      {/* Warning banner: show when attempts are getting close to limit */}
      {!isBlocked && clientAttempts >= 3 && (
        <div
          className="rounded-lg bg-yellow-50 border border-yellow-200 px-3 py-2.5 text-xs text-yellow-700"
          role="alert"
        >
          {t("login.attemptsLeft", { n: effectiveRemaining })}
        </div>
      )}

      {/* Blocked banner */}
      {isBlocked && (
        <div
          className="rounded-lg bg-red-50 border border-red-200 px-3 py-2.5 text-xs text-red-700"
          role="alert"
        >
          {t("login.blocked")}{" "}
          <Link href="/forgot-password" className="font-medium underline">
            {t("login.resetPassword")}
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
          <span className="bg-white px-2 text-gray-400">
            {t("auth.orEmail")}
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {/* Email field */}
        <div className="space-y-1.5">
          <Label htmlFor="email" className="text-sm text-gray-700">
            {t("auth.email")}
          </Label>
          <Input
            id="email"
            type="email"
            placeholder={t("auth.emailPlaceholder")}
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

        {/* Password field */}
        <PasswordField
          register={register}
          errors={errors}
          disabled={loading || isBlocked}
        />

        {/* Remember me checkbox */}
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
            {t("login.remember")}
          </Label>
        </div>

        {/* Turnstile widget — key change triggers remount/reset */}
        {!isBlocked && (
          <Turnstile
            key={captchaKey}
            siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY!}
            onSuccess={(token) => setCaptchaToken(token)}
            onExpire={() => setCaptchaToken(null)}
            onError={() => {
              setCaptchaToken(null);
              toast.error(t("auth.captchaLoadFailed"));
            }}
            options={{ language: "auto" }}
          />
        )}

        {/* Disabled until captcha is solved or account is blocked */}
        <Button
          type="submit"
          className="w-full h-12 bg-green-600 hover:bg-green-700 text-white font-medium"
          disabled={loading || isBlocked || !captchaToken}
          aria-busy={loading}
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" />
              {t("login.signingIn")}
            </span>
          ) : (
            t("login.submit")
          )}
        </Button>
      </form>

      <p className="text-center text-sm text-gray-500">
        {t("login.noAccount")}{" "}
        <Link
          href="/register"
          className="text-green-600 font-medium hover:underline"
        >
          {t("login.registerLink")}
        </Link>
      </p>
    </div>
  );
}
