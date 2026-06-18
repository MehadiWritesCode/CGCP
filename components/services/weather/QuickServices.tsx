import { AlertTriangle, MapPin, CloudRain } from "lucide-react";

// ── Quick-service shortcut cards ────────────────────────────────────────

/** Three tappable shortcut cards linking to emergency, hospital, and disaster-report pages */
export function QuickServices() {
  const services = [
    {
      icon: <AlertTriangle className="w-5 h-5 text-red-500" />,
      title: "জরুরি সেবা",
      desc: "ফায়ার, পুলিশ, এ্যাম্বুলেন্স",
      href: "/emergency",
      hover: "hover:border-red-200 hover:bg-red-50",
    },
    {
      icon: <MapPin className="w-5 h-5 text-green-600" />,
      title: "হাসপাতাল খুঁজুন",
      desc: "কাছের হাসপাতাল ও ক্লিনিক",
      href: "/hospitals",
      hover: "hover:border-green-200 hover:bg-green-50",
    },
    {
      icon: <CloudRain className="w-5 h-5 text-blue-500" />,
      title: "দুর্যোগ রিপোর্ট",
      desc: "বন্যা বা ঝড়ের খবর দিন",
      href: "/report",
      hover: "hover:border-blue-200 hover:bg-blue-50",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {services.map((s, i) => (
        <a
          key={i}
          href={s.href}
          className={`flex items-center gap-3 bg-white border border-gray-100 rounded-xl px-4 py-3.5 transition-all group ${s.hover}`}
        >
          <div className="w-10 h-10 rounded-xl bg-gray-50 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
            {s.icon}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-800">{s.title}</p>
            <p className="text-xs text-gray-400 truncate">{s.desc}</p>
          </div>
        </a>
      ))}
    </div>
  );
}
