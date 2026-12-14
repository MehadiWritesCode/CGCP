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

import { useActionState, useMemo } from "react";
import { useT } from "@/lib/i18n/client";
import { useForm, FormProvider } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { Field, FormSelect, Section } from "@/components/ui/shared/ProfileForm";
import { AddressFields } from "@/components/citizen/profile/ui/AddressFields";

import {
  updateProfileAction,
  type UpdateProfileState,
} from "@/app/(citizen)/profile/actions";
import { ProfileData } from "@/lib/queries/citizen/profile";
import {
  UpdateProfileFormData,
  createUpdateProfileSchema,
} from "../../../lib/schemas/citizen/profileSchema";

const initialState: UpdateProfileState = { success: false, message: "" };

export function ProfileForm({ profile }: { profile: ProfileData }) {
  const t = useT();
  const schema = useMemo(() => createUpdateProfileSchema(t), [t]);
  const [state, formAction, isPending] = useActionState(
    updateProfileAction,
    initialState,
  );

  const methods = useForm<UpdateProfileFormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      full_name: profile.full_name ?? "",
      phone: profile.phone ?? "",
      date_of_birth: profile.date_of_birth ?? "",
      gender: profile.gender ?? "",
      division: profile.division ?? "",
      district: profile.district ?? "",
      upazila: profile.upazila ?? "",
      union_or_ward: profile.union_or_ward ?? "",
      village_or_area: profile.village_or_area ?? "",
      road_or_house: profile.road_or_house ?? "",
      postal_code: profile.postal_code ?? "",
    },
  });

  const {
    register,
    formState: { errors },
  } = methods;

  useEffect(() => {
    if (!state.message) return;
    if (state.success) toast.success(state.message);
    else if (state.message !== "") toast.error(state.message);
  }, [state]);

  useEffect(() => {
    if (!state.errors) return;
    for (const [field, message] of Object.entries(state.errors)) {
      methods.setError(field as keyof UpdateProfileFormData, { message });
    }
  }, [state.errors, methods]);

  return (
    <FormProvider {...methods}>
      <form action={formAction} className="space-y-4 md:space-y-5">
        {/* Personal Information Section */}
        <Section title={t("pf.personal")}>
          <Field label={t("pf.fullName")} error={errors.full_name?.message}>
            <Input
              className={`h-11 rounded-xl border transition-all focus-visible:ring-green-500
                ${errors.full_name ? "border-red-300 bg-red-50" : "border-gray-200"}
              `}
              {...register("full_name")}
            />
          </Field>

          <Field label={t("auth.email")}>
            <Input
              value={profile.email}
              disabled
              className="h-11 rounded-xl border border-gray-200 bg-gray-50 text-gray-400"
            />
          </Field>

          <Field label={t("auth.phone")} error={errors.phone?.message}>
            <Input
              placeholder="01XXXXXXXXX"
              className={`h-11 rounded-xl border transition-all focus-visible:ring-green-500
                ${errors.phone ? "border-red-300 bg-red-50" : "border-gray-200"}
              `}
              {...register("phone")}
            />
          </Field>

          {/* Date & Gender - Responsive Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Field label={t("pf.dob")}>
              <Input
                type="date"
                className="h-11 rounded-xl border border-gray-200 focus-visible:ring-green-500"
                {...register("date_of_birth")}
              />
            </Field>
            <Field label={t("pf.gender")}>
              <FormSelect
                placeholder={t("common.select")}
                {...register("gender")}
              >
                <option value="male">{t("pf.male")}</option>
                <option value="female">{t("pf.female")}</option>
                <option value="other">{t("pf.other")}</option>
              </FormSelect>
            </Field>
          </div>

          <Field label={t("pf.nid")} hint={t("pf.nidLocked")}>
            <Input
              value={profile.national_id ?? ""}
              disabled
              className="h-11 rounded-xl border border-gray-200 bg-gray-50 text-gray-400"
            />
          </Field>
        </Section>

        {/* Address Section */}
        <Section title={t("pf.address")}>
          <AddressFields
            initialDivision={profile.division}
            initialDistrict={profile.district}
            initialUpazila={profile.upazila}
          />
        </Section>

        {/* Submit Button - Full Width on Mobile, Auto on Desktop */}
        <Button
          type="submit"
          className="w-full h-12 bg-green-600 hover:bg-green-700 active:bg-green-800 text-white font-semibold text-[15px] rounded-xl shadow-sm transition-all"
          disabled={isPending}
        >
          {isPending ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            t("pf.update")
          )}
        </Button>
      </form>
    </FormProvider>
  );
}
