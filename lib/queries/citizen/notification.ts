// lib/queries/citizen-notifications/index.ts

import "server-only";

import { createClient } from "@/lib/supabase/server";
import {
  NotificationRowSchema,
  type NotificationRow,
} from "@/lib/schemas/citizen/notification";

export async function fetchUserNotifications(
  userId: string,
): Promise<NotificationRow[]> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("notifications")
    .select("id, user_id, type, title, body, is_read, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    console.error(
      "[citizen-notifications] fetchUserNotifications error:",
      error.message,
    );
    throw new Error("বিজ্ঞপ্তি লোড করতে সমস্যা হয়েছে।");
  }

  const parsed = NotificationRowSchema.array().safeParse(data ?? []);
  if (!parsed.success) {
    console.error(
      "[citizen-notifications] fetchUserNotifications parse error:",
      parsed.error.flatten(),
    );
    throw new Error("ডেটা যাচাই করতে সমস্যা হয়েছে।");
  }

  return parsed.data;
}

export async function fetchProfileName(userId: string): Promise<string | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", userId)
    .single();

  if (error) {
    // Non-fatal — page renders fine without a name
    console.error(
      "[citizen-notifications] fetchProfileName error:",
      error.message,
    );
    return null;
  }

  return typeof data?.full_name === "string" ? data.full_name : null;
}
