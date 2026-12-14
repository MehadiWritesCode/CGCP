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

import { useMemo, useState } from "react";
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
import { useT } from "@/lib/i18n/client";

export default function ResetPasswordPage() {
  const t = useT();
  const schema = useMemo(
    () =>
      z
        .object({
          password: z.string().min(6, t("v.passwordMin")),
          confirm_password: z.string(),
        })
        .refine((d) => d.password === d.confirm_password, {
          message: t("v.passwordMismatch"),
          path: ["confirm_password"],
        }),
    [t],
  );
  type FormData = z.infer<typeof schema>;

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
      toast.error(t("auth.failed"), { description: error.message });
      setLoading(false);
      return;
    }

    toast.success(t("reset.successTitle"), {
      description: t("reset.successDesc"),
    });

    router.push("/login");
  }

  return (
    <Card className="w-full max-w-md shadow-sm border border-gray-200">
      <CardHeader className="space-y-1 pb-4">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-md bg-green-600 flex items-center justify-center">
            <span className="text-white text-sm font-bold">
              {t("auth.brandMark")}
            </span>
          </div>
          <span className="text-sm font-semibold text-gray-700 tracking-wide">
            CGCP
          </span>
        </div>
        <h1 className="text-2xl font-semibold text-gray-900">
          {t("reset.title")}
        </h1>
        <p className="text-sm text-gray-500">
          {t("reset.subtitle")}
        </p>
      </CardHeader>

      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-sm text-gray-700">
              {t("reset.newPassword")}
            </Label>
            <Input
              id="password"
              type="password"
              placeholder={t("reset.newPasswordPlaceholder")}
              className="h-11"
              {...register("password")}
            />
            {errors.password && (
              <p className="text-xs text-red-500">{errors.password.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="confirm_password" className="text-sm text-gray-700">
              {t("auth.confirmPassword")}
            </Label>
            <Input
              id="confirm_password"
              type="password"
              placeholder={t("auth.confirmPasswordPlaceholder")}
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
              t("reset.submit")
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
