import { createClient } from "@/lib/supabase/server";
import { Topbar } from "@/components/layout/citizen/Topbar";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {
  ChevronLeft,
  MapPin,
  Calendar,
  Eye,
  ThumbsUp,
  AlertTriangle,
  EyeOff,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const statusConfig: Record<
  string,
  { label: string; color: string; bg: string }
> = {
  pending: {
    label: "অপেক্ষমান",
    color: "text-yellow-700",
    bg: "bg-yellow-100",
  },
  ai_verified: {
    label: "AI যাচাইকৃত",
    color: "text-blue-700",
    bg: "bg-blue-100",
  },
  ai_rejected: {
    label: "প্রত্যাখ্যাত",
    color: "text-red-700",
    bg: "bg-red-100",
  },
  assigned: { label: "নিযুক্ত", color: "text-purple-700", bg: "bg-purple-100" },
  in_progress: {
    label: "চলমান",
    color: "text-orange-700",
    bg: "bg-orange-100",
  },
  resolved: {
    label: "সমাধান হয়েছে",
    color: "text-green-700",
    bg: "bg-green-100",
  },
  closed: { label: "বন্ধ", color: "text-gray-600", bg: "bg-gray-100" },
  reopened: { label: "পুনরায় খোলা", color: "text-red-700", bg: "bg-red-100" },
};

const categoryLabel: Record<string, string> = {
  road_damage: "রাস্তার ক্ষতি",
  power_outage: "বিদ্যুৎ বিভ্রাট",
  water_supply: "পানি সরবরাহ",
  crime: "অপরাধ",
  emergency: "জরুরি অবস্থা",
  garbage: "ময়লা আবর্জনা",
  drainage: "ড্রেনেজ সমস্যা",
  street_light: "রাস্তার আলো",
  public_property: "সরকারি সম্পদ",
  fire: "আগুন",
  health_hazard: "স্বাস্থ্য ঝুঁকি",
  other: "অন্যান্য",
};

interface Department {
  name: string;
  type: string;
  head_phone: string | null;
}

interface ReportMedia {
  id: string;
  public_url: string;
  media_type: "image" | "video";
}

interface ReportUpdate {
  id: string;
  note: string | null;
  is_public: boolean;
  new_status: string;
  created_at: string;
  updated_by: {
    full_name: string | null;
    role: string;
  } | null;
}

export default async function ReportDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: report } = await supabase
    .from("reports")
    .select(
      `
      *,
      report_media(*),
      report_updates(*, updated_by(full_name, role)),
      departments:assigned_dept_id(name, type, head_phone)
    `,
    )
    .eq("id", params.id)
    .eq("citizen_id", user.id)
    .single();

  if (!report) notFound();

  // increment view count
  await supabase
    .from("reports")
    .update({ view_count: (report.view_count ?? 0) + 1 })
    .eq("id", report.id);

  const status = statusConfig[report.status] ?? {
    label: report.status,
    color: "text-gray-600",
    bg: "bg-gray-100",
  };

  const timeline = [
    { label: "রিপোর্ট জমা হয়েছে", date: report.created_at, done: true },
    {
      label: "AI যাচাই",
      date: report.ai_checked_at,
      done: report.ai_verified !== null,
    },
    {
      label: "বিভাগে নিযুক্ত",
      date: report.assigned_at,
      done: !!report.assigned_at,
    },
    {
      label: "সমাধান হয়েছে",
      date: report.resolved_at,
      done: !!report.resolved_at,
    },
  ];

  return (
    <div className="flex flex-col min-h-screen pb-20 md:pb-0">
      <Topbar title="রিপোর্ট বিবরণ" />

      <main className="flex-1 px-4 md:px-6 py-6 max-w-3xl w-full mx-auto space-y-5">
        {/* Back */}
        <Link
          href="/report/history"
          className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700"
        >
          <ChevronLeft className="w-4 h-4" />
          সব রিপোর্ট
        </Link>

        {/* Header Card */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5 space-y-3">
          <div className="flex items-start justify-between gap-3 flex-wrap">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <span
                  className={`text-xs px-2.5 py-1 rounded-full font-medium ${status.bg} ${status.color}`}
                >
                  {status.label}
                </span>
                {report.is_emergency && (
                  <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-red-100 text-red-700 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> জরুরি
                  </span>
                )}
                {report.is_anonymous && (
                  <span className="text-xs px-2.5 py-1 rounded-full font-medium bg-purple-100 text-purple-700 flex items-center gap-1">
                    <EyeOff className="w-3 h-3" /> গোপন
                  </span>
                )}
              </div>
              <h1 className="text-lg font-bold text-gray-900">
                {report.title}
              </h1>
            </div>
          </div>

          <div className="flex flex-wrap gap-4 text-xs text-gray-500">
            <span className="flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" />
              {new Date(report.created_at).toLocaleDateString("bn-BD", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
            {report.address && (
              <span className="flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" />
                {report.address}
              </span>
            )}
            <span className="flex items-center gap-1">
              <Eye className="w-3.5 h-3.5" />
              {report.view_count} বার দেখা হয়েছে
            </span>
            <span className="flex items-center gap-1">
              <ThumbsUp className="w-3.5 h-3.5" />
              {report.upvote_count} সমর্থন
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs bg-gray-100 text-gray-600 px-2.5 py-1 rounded-full">
              {categoryLabel[report.category] ?? report.category}
            </span>
          </div>
        </div>

        {/* Description */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h2 className="font-semibold text-gray-800 text-sm mb-3">বিবরণ</h2>
          <p className="text-sm text-gray-600 leading-relaxed whitespace-pre-wrap">
            {report.description}
          </p>
        </div>

        {/* Media */}
        {report.report_media && report.report_media.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <h2 className="font-semibold text-gray-800 text-sm mb-3">
              সংযুক্ত মিডিয়া ({report.report_media.length}টি)
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {report.report_media.map((media: ReportMedia) => (
                <Link
                  key={media.id}
                  href={media.public_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative aspect-square rounded-lg overflow-hidden border border-gray-100 block"
                >
                  {media.media_type === "image" ? (
                    <Image
                      src={media.public_url}
                      alt=""
                      fill
                      className="object-cover hover:opacity-90 transition-opacity"
                    />
                  ) : (
                    <video
                      src={media.public_url}
                      className="w-full h-full object-cover"
                      controls
                    />
                  )}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* AI Verdict */}
        {report.ai_verdict && (
          <div
            className={`rounded-xl border p-4 ${
              report.ai_verified
                ? "bg-blue-50 border-blue-200"
                : "bg-red-50 border-red-200"
            }`}
          >
            <p
              className={`text-xs font-semibold mb-1 ${
                report.ai_verified ? "text-blue-700" : "text-red-700"
              }`}
            >
              🤖 AI বিশ্লেষণ
            </p>
            <p
              className={`text-sm ${
                report.ai_verified ? "text-blue-600" : "text-red-600"
              }`}
            >
              {report.ai_verdict}
            </p>
            {report.ai_confidence_score && (
              <p className="text-xs text-gray-400 mt-1">
                আস্থার মাত্রা: {report.ai_confidence_score}%
              </p>
            )}
          </div>
        )}

        {/* Assigned Department */}
        {report.departments && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <h2 className="font-semibold text-gray-800 text-sm mb-3">
              দায়িত্বপ্রাপ্ত বিভাগ
            </h2>
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <p className="font-medium text-gray-800 text-sm">
                  {(report.departments as Department).name}
                </p>
                {report.assigned_at && (
                  <p className="text-xs text-gray-400 mt-0.5">
                    নিযুক্ত:{" "}
                    {new Date(report.assigned_at).toLocaleDateString("bn-BD")}
                  </p>
                )}
              </div>
              {(report.departments as Department).head_phone && (
                <a
                  href={`tel:${(report.departments as Department).head_phone}`}
                >
                  <Button
                    variant="outline"
                    className="text-sm h-9 text-green-600 border-green-200"
                  >
                    📞 যোগাযোগ করুন
                  </Button>
                </a>
              )}
            </div>
          </div>
        )}

        {/* Resolution Note */}
        {report.resolution_note && (
          <div className="bg-green-50 border border-green-200 rounded-xl p-4">
            <p className="text-xs font-semibold text-green-700 mb-1">
              ✅ সমাধানের বিবরণ
            </p>
            <p className="text-sm text-green-600">{report.resolution_note}</p>
            {report.resolved_at && (
              <p className="text-xs text-gray-400 mt-1">
                {new Date(report.resolved_at).toLocaleDateString("bn-BD")}
              </p>
            )}
          </div>
        )}

        {/* Timeline */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
          <h2 className="font-semibold text-gray-800 text-sm mb-4">অগ্রগতি</h2>
          <div className="relative">
            <div className="absolute left-3.5 top-0 bottom-0 w-px bg-gray-100" />
            <div className="space-y-5">
              {timeline.map((step, i) => (
                <div key={i} className="flex items-start gap-4 relative">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 z-10 ${
                      step.done ? "bg-green-500" : "bg-gray-100"
                    }`}
                  >
                    {step.done ? (
                      <span className="text-white text-xs">✓</span>
                    ) : (
                      <Clock className="w-3.5 h-3.5 text-gray-400" />
                    )}
                  </div>
                  <div className="pt-0.5">
                    <p
                      className={`text-sm font-medium ${
                        step.done ? "text-gray-800" : "text-gray-400"
                      }`}
                    >
                      {step.label}
                    </p>
                    {step.date && (
                      <p className="text-xs text-gray-400 mt-0.5">
                        {new Date(step.date).toLocaleDateString("bn-BD", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        })}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Updates */}
        {report.report_updates && report.report_updates.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-5">
            <h2 className="font-semibold text-gray-800 text-sm mb-4">
              আপডেট ইতিহাস
            </h2>
            <div className="space-y-3">
              {report.report_updates
                .filter((u: ReportUpdate) => u.is_public)
                .map((update: ReportUpdate) => (
                  <div
                    key={update.id}
                    className="flex gap-3 pb-3 border-b border-gray-50 last:border-0 last:pb-0"
                  >
                    <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                      <span className="text-xs">👤</span>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-medium text-gray-700">
                          {update.updated_by?.full_name ?? "কর্তৃপক্ষ"}
                        </span>
                        <span
                          className={`text-xs px-2 py-0.5 rounded-full ${
                            statusConfig[update.new_status]?.bg ?? "bg-gray-100"
                          } ${statusConfig[update.new_status]?.color ?? "text-gray-600"}`}
                        >
                          {statusConfig[update.new_status]?.label ??
                            update.new_status}
                        </span>
                      </div>
                      {update.note && (
                        <p className="text-xs text-gray-500 mt-1">
                          {update.note}
                        </p>
                      )}
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(update.created_at).toLocaleDateString(
                          "bn-BD",
                        )}
                      </p>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Reopen button */}
        {report.status === "resolved" && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 flex items-center justify-between gap-3 flex-wrap">
            <div>
              <p className="text-sm font-medium text-yellow-800">
                সমস্যা এখনো আছে?
              </p>
              <p className="text-xs text-yellow-600 mt-0.5">
                রিপোর্টটি পুনরায় খুলতে পারবেন
              </p>
            </div>
            <Button
              variant="outline"
              className="text-sm h-9 border-yellow-300 text-yellow-700 hover:bg-yellow-100"
            >
              পুনরায় খুলুন
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
