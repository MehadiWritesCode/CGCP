// app/(auth)/register/actions.ts
"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { z } from "zod";

const registerSchema = z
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

export type RegisterActionResult = {
  error?: string;
  fieldError?: {
    full_name?: string;
    email?: string;
    phone?: string;
    password?: string;
    confirm_password?: string;
  };
};

export async function registerWithEmail(
  formData: FormData,
): Promise<RegisterActionResult | never> {
  const raw = {
    full_name: formData.get("full_name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
    confirm_password: formData.get("confirm_password"),
  };

  const parsed = registerSchema.safeParse(raw);

  if (!parsed.success) {
    const fieldErrors = parsed.error.flatten().fieldErrors;
    return {
      fieldError: {
        full_name: fieldErrors.full_name?.[0],
        email: fieldErrors.email?.[0],
        phone: fieldErrors.phone?.[0],
        password: fieldErrors.password?.[0],
        confirm_password: fieldErrors.confirm_password?.[0],
      },
    };
  }

  const supabase = await createClient();

  const { error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: {
        full_name: parsed.data.full_name,
        phone: parsed.data.phone,
      },
    },
  });

  if (error) {
    if (error.message.includes("already registered")) {
      return { fieldError: { email: "এই ইমেইলে আগেই অ্যাকাউন্ট আছে" } };
    }
    return { error: error.message };
  }

  redirect("/register/verify-email");
}

export async function registerWithGoogle(): Promise<
  RegisterActionResult | never
> {
  const supabase = await createClient();

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
    },
  });

  if (error) return { error: error.message };
  if (data.url) redirect(data.url);
  return { error: "Google নিবন্ধন শুরু করা যায়নি" };
}
