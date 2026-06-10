import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";
import Image from "next/image";
import { ProfileCompleteForm } from "@/components/citizen/profile/ProfileCompleteForm";
import { getMyProfile } from "@/lib/queries/citizen/profile";
import { createClient } from "@/lib/supabase/server";

async function handleLogout() {
  "use server";
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export default async function ProfileCompletePage() {
  const profile = await getMyProfile();

  if (!profile) redirect("/login");
  if (profile.is_profile_complete) redirect("/dashboard");

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      {/* Navbar */}
      <nav className="bg-white border-b border-gray-100 px-4 md:px-6 py-4 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-md overflow-hidden shrink-0">
              <Image
                src="/logo.png"
                alt="CGCP Logo"
                width={32}
                height={32}
                className="w-full h-full object-cover"
              />
            </div>
            <span className="font-semibold text-gray-800">CGCP</span>
          </div>
          <form action={handleLogout}>
            <button
              type="submit"
              className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-red-500 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              লগআউট
            </button>
          </form>
        </div>
      </nav>

      {/* Progress bar */}
      <div className="h-1 bg-gray-100">
        <div className="h-full bg-green-500 w-2/3" />
      </div>

      <main
        className="flex-1 px-4 md:px-6 py-5 max-w-4xl w-full mx-auto space-y-3"
        style={{ paddingBottom: "calc(56px + 1.25rem)" }}
      >
        <div className="mb-2 text-center">
          <h1 className="text-xl font-bold text-gray-900">
            প্রোফাইল সম্পন্ন করুন
          </h1>
          <p className="text-sm text-gray-500 mt-1">
            সেবা পেতে নিচের তথ্যগুলো পূরণ করুন
          </p>
        </div>

        <ProfileCompleteForm />
      </main>
    </div>
  );
}
