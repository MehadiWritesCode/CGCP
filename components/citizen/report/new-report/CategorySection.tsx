"use client";

import { useFormContext } from "react-hook-form";
import { AlertTriangle, CheckCircle2 } from "lucide-react";
import { categories, colorMap } from "@/lib/constants/categories";
import { Section } from "./ui/Section";
import type { ReportFormData } from "@/lib/schemas/citizen/reportSchema";

export function CategorySection() {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = useFormContext<ReportFormData>();

  const selectedParent = watch("parent_category");
  const selectedCategory = watch("category");
  const activeParent = categories.find((c) => c.value === selectedParent);

  return (
    <Section title="সমস্যার ধরন নির্বাচন করুন" badge="*">
      {/* Parent categories */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {categories.map((cat) => {
          const colors = colorMap[cat.color];
          const isSelected = selectedParent === cat.value;
          return (
            <button
              key={cat.value}
              type="button"
              onClick={() => setValue("parent_category", cat.value)}
              className={`relative flex flex-col items-center gap-2 p-3 rounded-xl border-2 transition-all duration-150
                ${isSelected ? colors.selected + " shadow-sm" : "bg-white border-gray-100 hover:border-gray-200"}
              `}
            >
              {isSelected && (
                <CheckCircle2 className="absolute top-1.5 right-1.5 w-3.5 h-3.5 text-white opacity-80" />
              )}
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center transition-colors ${isSelected ? "bg-white/20" : "bg-gray-50"}`}
              >
                <cat.icon
                  className={`w-5 h-5 ${isSelected ? "text-white" : colors.text}`}
                />
              </div>
              <span
                className={`text-[11px] font-semibold leading-tight text-center ${isSelected ? "text-white" : colors.text}`}
              >
                {cat.label}
              </span>
            </button>
          );
        })}
      </div>

      {errors.parent_category && (
        <p className="text-[12px] text-red-500 flex items-center gap-1">
          <AlertTriangle className="w-3 h-3" /> {errors.parent_category.message}
        </p>
      )}
      <input type="hidden" {...register("parent_category")} />

      {/* Sub-categories */}
      {activeParent && (
        <div className="space-y-2 pt-1">
          <p className="text-[12px] font-medium text-gray-500">
            উপ-বিভাগ বেছে নিন:
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
            {activeParent.subCategories.map((sub) => {
              const colors = colorMap[activeParent.color];
              const isSelected = selectedCategory === sub.value;
              return (
                <button
                  key={sub.value}
                  type="button"
                  onClick={() => setValue("category", sub.value)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl border-2 transition-all text-left
                    ${isSelected ? colors.selected + " shadow-sm" : "bg-white border-gray-100 hover:border-gray-200"}
                  `}
                >
                  <div
                    className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${isSelected ? "bg-white/20" : "bg-gray-50"}`}
                  >
                    <sub.icon
                      className={`w-4 h-4 ${isSelected ? "text-white" : colors.text}`}
                    />
                  </div>
                  <span
                    className={`text-[12px] font-medium ${isSelected ? "text-white" : colors.text}`}
                  >
                    {sub.label}
                  </span>
                  {isSelected && (
                    <CheckCircle2 className="w-3.5 h-3.5 text-white ml-auto opacity-80 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
          {errors.category && (
            <p className="text-[12px] text-red-500 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> {errors.category.message}
            </p>
          )}
        </div>
      )}
      <input type="hidden" {...register("category")} />
    </Section>
  );
}
