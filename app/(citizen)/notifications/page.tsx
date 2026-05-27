import { createClient } from "@/lib/supabase/server";
import { Topbar } from "@/components/layout/citizen/Topbar";
import { redirect } from "next/navigation";
import { BellOff, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { revalidatePath } from "next/cache";

const notifConfig: Record<string, { emoji: string; color: string }> = {
  report_submitted: { emoji: "📝", color: "bg-blue-50" },
  report_verified: { emoji: "✅", color: "bg-green-50" },
  report_assigned: { emoji: "📋", color: "bg-purple-50" },
  report_updated: { emoji: "🔄", color: "bg-orange-50" },
  report_resolved: { emoji: "🎉", color: "bg-green-50" },
  report_reopened: { emoji: "🔁", color: "bg-red-50" },
  complaint_update: { emoji: "📣", color: "bg-yellow-50" },
  system: { emoji: "⚙️", color: "bg-gray-50" },
};

async function markAllRead(userId: string) {
  "use server";
  const supabase = await createClient();
  await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", userId)
    .eq("is_read", false);
  revalidatePath("/notifications");
}

export default async function NotificationsPage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name")
    .eq("id", user.id)
    .single();

  const { data: notifications } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(50);

  const unreadCount = notifications?.filter((n) => !n.is_read).length ?? 0;
  const markRead = markAllRead.bind(null, user.id);

  return (
    <div className="flex flex-col min-h-screen pb-20 md:pb-0">
      <Topbar title="বিজ্ঞপ্তি" userName={profile?.full_name} />

      <main className="flex-1 px-4 md:px-6 py-6 max-w-2xl w-full mx-auto space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-gray-800">সব বিজ্ঞপ্তি</h2>
            {unreadCount > 0 && (
              <p className="text-xs text-gray-500 mt-0.5">
                {unreadCount}টি অপঠিত বিজ্ঞপ্তি
              </p>
            )}
          </div>
          {unreadCount > 0 && (
            <form action={markRead}>
              <Button
                type="submit"
                variant="outline"
                className="text-xs h-8 gap-1.5 text-green-600 border-green-200"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                সব পড়া হয়েছে
              </Button>
            </form>
          )}
        </div>

        {/* Notifications */}
        {!notifications || notifications.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 text-center py-16">
            <div className="w-14 h-14 rounded-full bg-gray-50 flex items-center justify-center mx-auto mb-3">
              <BellOff className="w-6 h-6 text-gray-300" />
            </div>
            <p className="text-sm text-gray-400">কোনো বিজ্ঞপ্তি নেই</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-gray-100 divide-y divide-gray-50">
            {notifications.map((notif) => {
              const config = notifConfig[notif.type] ?? {
                emoji: "🔔",
                color: "bg-gray-50",
              };
              return (
                <div
                  key={notif.id}
                  className={`flex items-start gap-3 px-4 py-4 transition-colors ${
                    !notif.is_read ? "bg-blue-50/30" : ""
                  }`}
                >
                  {/* Icon */}
                  <div
                    className={`w-9 h-9 rounded-full ${config.color} flex items-center justify-center shrink-0 text-lg`}
                  >
                    {config.emoji}
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p
                        className={`text-sm ${!notif.is_read ? "font-medium text-gray-900" : "text-gray-700"}`}
                      >
                        {notif.title}
                      </p>
                      {!notif.is_read && (
                        <div className="w-2 h-2 rounded-full bg-blue-500 shrink-0 mt-1.5" />
                      )}
                    </div>
                    {notif.body && (
                      <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">
                        {notif.body}
                      </p>
                    )}
                    <p className="text-xs text-gray-400 mt-1.5">
                      {new Date(notif.created_at).toLocaleDateString("bn-BD", {
                        year: "numeric",
                        month: "long",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
