export interface SubCategory {
  value: string;
  label: string;
  emoji: string;
}

export interface Category {
  value: string;
  label: string;
  emoji: string;
  color: string;
  subCategories: SubCategory[];
}

export const categories: Category[] = [
  {
    value: "crime",
    label: "অপরাধ",
    emoji: "🚨",
    color: "red",
    subCategories: [
      { value: "murder", label: "হত্যা", emoji: "🔪" },
      { value: "robbery", label: "ডাকাতি", emoji: "🦹" },
      { value: "theft", label: "চুরি", emoji: "🕵️" },
      { value: "rape", label: "ধর্ষণ", emoji: "⚠️" },
      { value: "assault", label: "মারধর", emoji: "👊" },
      { value: "threat", label: "হুমকি", emoji: "😡" },
      { value: "kidnapping", label: "অপহরণ", emoji: "🚗" },
      { value: "fraud", label: "প্রতারণা", emoji: "💸" },
      { value: "drug", label: "মাদক", emoji: "💊" },
      { value: "vandalism", label: "ভাঙচুর", emoji: "🔨" },
      { value: "crime_other", label: "অন্যান্য অপরাধ", emoji: "📋" },
    ],
  },
  {
    value: "urban",
    label: "নগর সমস্যা",
    emoji: "🏙️",
    color: "blue",
    subCategories: [
      { value: "road_damage", label: "রাস্তার ক্ষতি", emoji: "🛣️" },
      { value: "traffic_light", label: "ট্রাফিক লাইট", emoji: "🚦" },
      { value: "street_light", label: "রাস্তার আলো", emoji: "💡" },
      { value: "footpath", label: "ফুটপাথ সমস্যা", emoji: "🚶" },
      { value: "bridge_damage", label: "সেতু ক্ষতি", emoji: "🌉" },
      { value: "drainage", label: "ড্রেনেজ সমস্যা", emoji: "🌊" },
      { value: "garbage", label: "ময়লা আবর্জনা", emoji: "🗑️" },
      { value: "public_property", label: "সরকারি সম্পদ", emoji: "🏛️" },
      { value: "water_supply", label: "পানি সরবরাহ", emoji: "💧" },
      { value: "gas_supply", label: "গ্যাস সরবরাহ", emoji: "🔥" },
      { value: "urban_other", label: "অন্যান্য", emoji: "📋" },
    ],
  },
  {
    value: "emergency",
    label: "জরুরি অবস্থা",
    emoji: "🆘",
    color: "orange",
    subCategories: [
      { value: "fire", label: "আগুন", emoji: "🔥" },
      { value: "flood", label: "বন্যা", emoji: "🌊" },
      { value: "accident", label: "দুর্ঘটনা", emoji: "💥" },
      { value: "building_collapse", label: "ভবন ধস", emoji: "🏚️" },
      { value: "gas_leak", label: "গ্যাস লিক", emoji: "💨" },
      { value: "emergency_other", label: "অন্যান্য জরুরি", emoji: "📋" },
    ],
  },
  {
    value: "health",
    label: "স্বাস্থ্য",
    emoji: "🏥",
    color: "green",
    subCategories: [
      { value: "health_hazard", label: "স্বাস্থ্য ঝুঁকি", emoji: "⚕️" },
      { value: "epidemic", label: "মহামারী", emoji: "🦠" },
      { value: "hospital_issue", label: "হাসপাতাল সমস্যা", emoji: "🏨" },
      { value: "health_other", label: "অন্যান্য স্বাস্থ্য", emoji: "📋" },
    ],
  },
  {
    value: "environment",
    label: "পরিবেশ",
    emoji: "🌿",
    color: "green",
    subCategories: [
      { value: "air_pollution", label: "বায়ু দূষণ", emoji: "💨" },
      { value: "water_pollution", label: "পানি দূষণ", emoji: "🚰" },
      { value: "noise_pollution", label: "শব্দ দূষণ", emoji: "📢" },
      { value: "tree_cutting", label: "গাছ কাটা", emoji: "🌳" },
      { value: "environment_other", label: "অন্যান্য", emoji: "📋" },
    ],
  },
  {
    value: "power",
    label: "বিদ্যুৎ",
    emoji: "⚡",
    color: "yellow",
    subCategories: [
      { value: "power_outage", label: "বিদ্যুৎ বিভ্রাট", emoji: "🔌" },
      { value: "power_other", label: "অন্যান্য বিদ্যুৎ", emoji: "📋" },
    ],
  },
  {
    value: "other",
    label: "অন্যান্য",
    emoji: "📋",
    color: "gray",
    subCategories: [{ value: "other", label: "অন্যান্য", emoji: "📋" }],
  },
];

export const colorMap: Record<
  string,
  { bg: string; border: string; text: string; selected: string }
> = {
  red: {
    bg: "bg-red-50",
    border: "border-red-200",
    text: "text-red-700",
    selected: "bg-red-600 text-white border-red-600",
  },
  blue: {
    bg: "bg-blue-50",
    border: "border-blue-200",
    text: "text-blue-700",
    selected: "bg-blue-600 text-white border-blue-600",
  },
  orange: {
    bg: "bg-orange-50",
    border: "border-orange-200",
    text: "text-orange-700",
    selected: "bg-orange-600 text-white border-orange-600",
  },
  green: {
    bg: "bg-green-50",
    border: "border-green-200",
    text: "text-green-700",
    selected: "bg-green-600 text-white border-green-600",
  },
  yellow: {
    bg: "bg-yellow-50",
    border: "border-yellow-200",
    text: "text-yellow-700",
    selected: "bg-yellow-500 text-white border-yellow-500",
  },
  gray: {
    bg: "bg-gray-50",
    border: "border-gray-200",
    text: "text-gray-700",
    selected: "bg-gray-600 text-white border-gray-600",
  },
};
