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

import { useMemo } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, ChevronDown, AlertTriangle } from "lucide-react";
import type { Department, Report } from "./types";
import { useLocale, useT } from "@/lib/i18n/client";
import { localizeDigits, type Translator } from "@/lib/i18n/translate";

function createSchema(t: Translator) {
  return z.object({
    subject: z.string().min(5, t("v.cSubjectMin")).max(200, t("v.cSubjectMax")),
    body: z.string().min(30, t("v.cBodyMin")),
    against_dept_id: z.string().optional(),
    report_id: z.string().optional(),
  });
}
export type ComplaintFormData = z.infer<ReturnType<typeof createSchema>>;

function Field({
  label,
  required,
  optional,
  error,
  children,
}: {
  label: string;
  required?: boolean;
  optional?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  const t = useT();
  return (
    <div className="space-y-1.5">
      <Label className="text-[13px] font-medium text-gray-700">
        {label}
        {required && <span className="text-red-500 ml-0.5">*</span>}
        {optional && (
          <span className="text-gray-400 font-normal ml-1">
            {t("common.optional")}
          </span>
        )}
      </Label>
      {children}
      {error && (
        <p className="text-[12px] text-red-500 flex items-center gap-1">
          <AlertTriangle className="w-3 h-3 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

function SelectField({
  placeholder,
  error,
  disabled,
  children,
  ...props
}: React.SelectHTMLAttributes<HTMLSelectElement> & {
  placeholder: string;
  error?: boolean;
}) {
  return (
    <div className="relative">
      <select
        disabled={disabled}
        className={`w-full h-11 rounded-xl border px-3 pr-9 text-sm bg-white appearance-none transition-all outline-none
          focus:ring-2 focus:ring-green-500 focus:border-transparent
          disabled:bg-gray-50 disabled:text-gray-400 disabled:cursor-not-allowed
          ${error ? "border-red-300 bg-red-50" : "border-gray-200 text-gray-800"}
        `}
        {...props}
      >
        <option value="">{placeholder}</option>
        {children}
      </select>
      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
    </div>
  );
}

interface ComplaintFormProps {
  departments: Department[];
  reports: Report[];
  onSubmit: (data: ComplaintFormData) => Promise<void>;
  onCancel: () => void;
  loading: boolean;
}

export function ComplaintForm({
  departments,
  reports,
  onSubmit,
  onCancel,
  loading,
}: ComplaintFormProps) {
  const t = useT();
  const locale = useLocale();
  const schema = useMemo(() => createSchema(t), [t]);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ComplaintFormData>({ resolver: zodResolver(schema) });

  const onInvalid = () => {
    const first = Object.values(errors)[0];
    if (first?.message)
      toast.error(t("rn.fillForm"), {
        description: first.message as string,
      });
  };

  const handleCancel = () => {
    reset();
    onCancel();
  };

  return (
    <div className="bg-white md:rounded-2xl md:border md:border-gray-100 md:shadow-sm -mx-4 md:mx-0 overflow-hidden">
      <div className="px-4 pt-4 pb-3 border-b border-gray-50">
        <span className="text-[13px] font-semibold text-gray-800">
          {t("cs.details")}
        </span>
      </div>
      <div className="px-4 py-4">
        <form
          onSubmit={handleSubmit(onSubmit, onInvalid)}
          noValidate
          className="space-y-3"
        >
          <Field
            label={t("cs.subject")}
            required
            error={errors.subject?.message}
          >
            <Input
              placeholder={t("cs.subjectPh")}
              className={`h-11 rounded-xl border transition-all focus-visible:ring-green-500
                ${errors.subject ? "border-red-300 bg-red-50" : "border-gray-200"}`}
              {...register("subject")}
            />
          </Field>

          <Field label={t("cs.againstDept")} optional>
            <SelectField
              placeholder={t("cs.selectDept")}
              {...register("against_dept_id")}
            >
              {departments.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name}
                </option>
              ))}
            </SelectField>
          </Field>

          {reports.length > 0 && (
            <Field label={t("cs.relatedReport")} optional>
              <SelectField
                placeholder={t("cs.selectReport")}
                {...register("report_id")}
              >
                {reports.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.title}
                  </option>
                ))}
              </SelectField>
            </Field>
          )}

          <Field
            label={t("rn.description")}
            required
            error={errors.body?.message}
          >
            <textarea
              placeholder={t("cs.bodyPh", { n: localizeDigits(30, locale) })}
              className={`w-full min-h-32 px-3 py-2.5 text-sm rounded-xl border transition-all resize-none
                focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent
                ${errors.body ? "border-red-300 bg-red-50" : "border-gray-200"}`}
              {...register("body")}
            />
          </Field>

          <div className="flex gap-3 pt-1">
            <Button
              type="button"
              variant="outline"
              className="flex-1 h-11 rounded-xl"
              onClick={handleCancel}
            >
              {t("common.cancel")}
            </Button>
            <Button
              type="submit"
              className="flex-1 h-11 rounded-xl bg-green-600 hover:bg-green-700 text-white font-semibold"
              disabled={loading}
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                t("cs.submit")
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
