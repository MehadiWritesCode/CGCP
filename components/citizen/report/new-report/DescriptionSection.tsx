"use client";

import { useFormContext } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { Section } from "./ui/Section";
import { Field } from "./ui/Field";
import type { ReportFormData } from "@/lib/schemas/citizen/reportSchema";

export function DescriptionSection() {
  const {
    register,
    formState: { errors },
  } = useFormContext<ReportFormData>();

  return (
    <Section title="রিপোর্টের বিবরণ">
      <Field label="শিরোনাম" required error={errors.title?.message}>
        <Input
          placeholder="সংক্ষেপে সমস্যাটি লিখুন"
          className={`h-11 rounded-xl border transition-all focus-visible:ring-green-500
            ${errors.title ? "border-red-300 bg-red-50 focus-visible:ring-red-400" : "border-gray-200"}
          `}
          {...register("title")}
        />
      </Field>

      <Field
        label="বিস্তারিত বিবরণ"
        required
        error={errors.description?.message}
      >
        <textarea
          placeholder="সমস্যাটি বিস্তারিত বর্ণনা করুন — কখন হয়েছে, কতটা মারাত্মক, কী ক্ষতি হচ্ছে (কমপক্ষে ২০ অক্ষর)"
          className={`w-full min-h-28 px-3 py-2.5 text-sm rounded-xl border transition-all resize-none
            focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent
            ${errors.description ? "border-red-300 bg-red-50 focus:ring-red-400" : "border-gray-200"}
          `}
          {...register("description")}
        />
      </Field>
    </Section>
  );
}
