export const roleColors: Record<string, string> = {
  citizen: "bg-gray-100 text-gray-800",
  police: "bg-blue-100 text-blue-800",
  urban_local: "bg-green-100 text-green-800",
  fire_service: "bg-red-100 text-red-800",
  health: "bg-purple-100 text-purple-800",
  education: "bg-yellow-100 text-yellow-800",
  admin: "bg-orange-100 text-orange-800",
};

export const roleLabels: Record<string, string> = {
  citizen: "নাগরিক",
  police: "পুলিশ",
  urban_local: "নগর স্থানীয়",
  fire_service: "অগ্নি সেবা",
  health: "স্বাস্থ্য",
  education: "শিক্ষা",
  admin: "অ্যাডমিন",
};

export const statCards = [
  { role: "citizen", label: "নাগরিক", color: "bg-gray-50 border-gray-200" },
  { role: "police", label: "পুলিশ", color: "bg-blue-50 border-blue-200" },
  {
    role: "urban_local",
    label: "নগর স্থানীয়",
    color: "bg-green-50 border-green-200",
  },
  { role: "admin", label: "অ্যাডমিন", color: "bg-orange-50 border-orange-200" },
];
