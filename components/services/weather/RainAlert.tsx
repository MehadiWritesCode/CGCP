import { Umbrella } from "lucide-react";
import { RainInfo } from "./types/types";
import { toBN } from "./lib/helpers";

interface RainAlertProps {
  rainInfo: RainInfo;
  nextPop: number; // percentage 0-100
}

// ── Rain advisory banner ────────────────────────────────────────────────

/** Displays a colour-coded banner with a rain advisory message and probability */
export function RainAlert({ rainInfo, nextPop }: RainAlertProps) {
  const { level, msg } = rainInfo;

  // Colour sets keyed by severity level
  const colors = {
    danger: {
      wrap: "bg-red-50 border-red-200",
      icon: "bg-red-100",
      iconFg: "text-red-500",
      title: "text-red-700",
      body: "text-red-600",
      pct: "text-red-500",
    },
    warn: {
      wrap: "bg-amber-50 border-amber-200",
      icon: "bg-amber-100",
      iconFg: "text-amber-500",
      title: "text-amber-700",
      body: "text-amber-600",
      pct: "text-amber-500",
    },
    safe: {
      wrap: "bg-emerald-50 border-emerald-200",
      icon: "bg-emerald-100",
      iconFg: "text-emerald-600",
      title: "text-emerald-700",
      body: "text-emerald-600",
      pct: "text-emerald-500",
    },
  };

  const c = colors[level];
  const titleText =
    level === "danger"
      ? "⚠️ সতর্কতা"
      : level === "warn"
        ? "সাবধান"
        : "✓ পরিষ্কার আবহাওয়া";

  return (
    <div
      className={`flex items-start gap-4 rounded-2xl px-5 py-4 border ${c.wrap}`}
    >
      {/* Icon */}
      <div
        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${c.icon}`}
      >
        <Umbrella className={`w-5 h-5 ${c.iconFg}`} />
      </div>

      {/* Message */}
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-semibold ${c.title}`}>{titleText}</p>
        <p className={`text-sm mt-0.5 ${c.body}`}>{msg}</p>
      </div>

      {/* Probability */}
      <div className="text-right shrink-0">
        <p className={`text-3xl font-bold leading-none ${c.pct}`}>
          {toBN(nextPop)}%
        </p>
        <p className="text-xs text-gray-400 mt-1">বৃষ্টির সম্ভাবনা</p>
      </div>
    </div>
  );
}
