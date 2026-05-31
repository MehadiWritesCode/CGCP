import { getMyProfile } from "@/lib/queries/citizen/profile";
import { NewReportForm } from "@/components/citizen/report/new-report/NewReportForm";

export default async function NewReportPage() {
  const profile = await getMyProfile();
  return <NewReportForm profileLocation={profile} />;
}
