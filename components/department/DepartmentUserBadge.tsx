import { getCurrentProfile } from "@/lib/auth/getCurrentUser";
import AdminAvatar from "@/components/admin/AdminAvatar";

export function DepartmentUserBadgeSkeleton() {
  return (
    <div className="flex items-center gap-4">
      <div className="h-4 w-24 rounded bg-gray-200 animate-pulse" />
      <div className="w-10 h-10 rounded-full bg-gray-200 animate-pulse" />
    </div>
  );
}

export default async function DepartmentUserBadge() {
  const data = await getCurrentProfile();

  const displayName =
    data?.profile?.full_name || data?.user.email || "বিভাগীয় ব্যবহারকারী";

  return (
    <div className="flex items-center gap-4">
      <div className="text-sm text-gray-600">{displayName}</div>
      <AdminAvatar src={data?.profile?.avatar_url ?? null} name={displayName} />
    </div>
  );
}
