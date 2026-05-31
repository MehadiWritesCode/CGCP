//  app/(citizen)/notifications/actions.ts

"use server";

import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { z } from "zod";

// Validate that userId is a proper UUID before touching the DB
const UserIdSchema = z.string().uuid();

export async function markAllNotificationsRead(userId: string): Promise<void> {
  // Reject malformed input before it reaches Supabase
  const parsed = UserIdSchema.safeParse(userId);
  if (!parsed.success) {
    console.error("[citizen-notifications] markAllRead: invalid userId");
    throw new Error("অনুরোধটি গ্রহণযোগ্য নয়।");
  }

  const supabase = await createClient();

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", parsed.data)
    .eq("is_read", false);

  if (error) {
    console.error("[citizen-notifications] markAllRead error:", error.message);
    throw new Error("বিজ্ঞপ্তি আপডেট করতে সমস্যা হয়েছে।");
  }

  revalidatePath("/notifications");
}
