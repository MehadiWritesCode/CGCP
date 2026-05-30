import { redirect } from "next/navigation";
import { Topbar } from "@/components/citizen/Topbar";
import { AvatarCard } from "@/components/citizen/profile/ui/AvatarCard";
import { ProfileForm } from "@/components/citizen/profile/ProfileForm";
import { getMyProfile } from "@/lib/queries/citizen/profile";

export default async function ProfilePage() {
  const profile = await getMyProfile();

  if (!profile) redirect("/login");

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Topbar title="প্রোফাইল" userName={profile.full_name} />

      <main
        className="flex-1 px-4 md:px-6 py-5 max-w-4xl w-full mx-auto space-y-3"
        style={{ paddingBottom: "calc(56px + 1.25rem)" }}
      >
        <AvatarCard profile={profile} />
        <ProfileForm profile={profile} />
      </main>
    </div>
  );
}
