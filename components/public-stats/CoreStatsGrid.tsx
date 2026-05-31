//  components/public-stats/ui/CoreStatsGrid.tsx

import { FileText, CheckCircle, Clock, Users } from "lucide-react";
import type { PublicStats } from "@/lib/schemas/public-stats";
import { toBanglaNum } from "./config";

interface Props {
  stats: Pick<
    PublicStats,
    | "total"
    | "resolved"
    | "pending"
    | "resolutionRate"
    | "avgResolutionHours"
    | "totalUsers"
    | "thisMonthTotal"
  >;
}

export function CoreStatsGrid({ stats }: Props) {
  const items = [
    {
      label: "মোট রিপোর্ট",
      value: toBanglaNum(stats.total),
      icon: FileText,
      color: "text-blue-600",
      bg: "bg-blue-50",
      sub: `এই মাসে ${toBanglaNum(stats.thisMonthTotal)}টি`,
    },
    {
      label: "সমাধানের হার",
      value: `${toBanglaNum(stats.resolutionRate)}%`,
      icon: CheckCircle,
      color: "text-green-600",
      bg: "bg-green-50",
      sub: `${toBanglaNum(stats.resolved)}টি সমাধান হয়েছে`,
    },
    {
      label: "গড় সমাধান সময়",
      value: `${toBanglaNum(stats.avgResolutionHours)}ঘণ্টা`,
      icon: Clock,
      color: "text-orange-600",
      bg: "bg-orange-50",
      sub: `${toBanglaNum(stats.pending)}টি অপেক্ষমান`,
    },
    {
      label: "নিবন্ধিত নাগরিক",
      value: toBanglaNum(stats.totalUsers),
      icon: Users,
      color: "text-purple-600",
      bg: "bg-purple-50",
      sub: "মোট ব্যবহারকারী",
    },
  ] as const;

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {items.map((stat) => (
        <div
          key={stat.label}
          className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3"
        >
          <div
            className={`w-10 h-10 rounded-xl ${stat.bg} flex items-center justify-center`}
          >
            <stat.icon className={`w-5 h-5 ${stat.color}`} />
          </div>
          <div>
            <p className="text-2xl md:text-3xl font-bold text-gray-900">
              {stat.value}
            </p>
            <p className="text-sm font-medium text-gray-700 mt-0.5">
              {stat.label}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">{stat.sub}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
