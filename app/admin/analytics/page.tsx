import { getAnalyticsData } from "./actions";
import { AnalyticsCharts } from "@/components/admin/analytics/AnalyticsCharts";
import { AlertCircle } from "lucide-react";

export default async function AdminAnalyticsPage() {
  const data = await getAnalyticsData();

  if (!data) {
    return (
      <div className="text-center py-12">
        <AlertCircle className="w-12 h-12 mx-auto text-gray-400 mb-4" />
        <h3 className="text-lg font-semibold text-gray-900">
          অ্যাডমিন অ্যাক্সেস প্রয়োজন
        </h3>
        <p className="text-gray-600 mt-2">আপনার অনুমতি নেই এই পৃষ্ঠায়।</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">বিশ্লেষণ</h1>
        <p className="text-gray-600 mt-2">প্ল্যাটফর্মের বিস্তারিত পরিসংখ্যান</p>
      </div>
      <AnalyticsCharts data={data} />
    </div>
  );
}
