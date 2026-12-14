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
import { Section, Field, FormSelect } from "@/components/ui/shared/ProfileForm";
import { AddressFields } from "@/components/citizen/profile/ui/AddressFields";
import {
  createCompleteProfileSchema,
  type CompleteProfileFormData,
} from "../../../lib/schemas/citizen/profileSchema";
import {
  completeProfileAction,
  type CompleteProfileState,
} from "@/app/(citizen)/profile/complete/actions";

const initialState: CompleteProfileState = { success: false, message: "" };

export function ProfileCompleteForm() {
  const t = useT();
  const schema = useMemo(() => createCompleteProfileSchema(t), [t]);
  const [state, formAction, isPending] = useActionState(
    completeProfileAction,
    initialState,
  );

  const methods = useForm<CompleteProfileFormData>({
    resolver: zodResolver(schema),
  });

  const {
    register,
    formState: { errors },
    setError,
  } = methods;

  useEffect(() => {
    if (!state.message) return;
    if (!state.success && state.message) toast.error(state.message);
  }, [state]);

  useEffect(() => {
    if (!state.errors) return;
    for (const [field, message] of Object.entries(state.errors)) {
      setError(field as keyof CompleteProfileFormData, { message });
    }
  }, [state.errors, setError]);

  return (
    <FormProvider {...methods}>
      <form action={formAction} className="space-y-3">
        <Section title={t("pf.personal")}>
          <Field
            label={t("pf.nidFull")}
            required
            error={errors.national_id?.message}
          >
            <Input
              placeholder={t("pf.nidPh")}
              className={`h-11 rounded-xl border transition-all focus-visible:ring-green-500
                ${errors.national_id ? "border-red-300 bg-red-50" : "border-gray-200"}
              `}
              {...register("national_id")}
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field
              label={t("pf.dob")}
              required
              error={errors.date_of_birth?.message}
            >
              <Input
                type="date"
                className={`h-11 rounded-xl border transition-all focus-visible:ring-green-500
                  ${errors.date_of_birth ? "border-red-300 bg-red-50" : "border-gray-200"}
                `}
                {...register("date_of_birth")}
              />
            </Field>

            <Field label={t("pf.gender")} required error={errors.gender?.message}>
              <FormSelect
                placeholder={t("common.select")}
                error={!!errors.gender}
                {...register("gender")}
              >
                <option value="male">{t("pf.male")}</option>
                <option value="female">{t("pf.female")}</option>
                <option value="other">{t("pf.other")}</option>
              </FormSelect>
            </Field>
          </div>
        </Section>

        <Section title={t("pf.permanentAddress")}>
          <AddressFields required />
        </Section>

        <Button
          type="submit"
          className="w-full h-12 bg-green-600 hover:bg-green-700 active:bg-green-800 text-white font-semibold text-[15px] rounded-xl shadow-sm transition-all"
          disabled={isPending}
        >
          {isPending ? (
            <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            t("pf.saveContinue")
          )}
        </Button>
      </form>
    </FormProvider>
  );
}
