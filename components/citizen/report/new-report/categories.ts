// lib/constants/categories.ts

import { type Enums } from "@/types/database.types";
import {
  Siren,
  Building2,
  AlertOctagon,
  HeartPulse,
  Leaf,
  Zap,
  LayoutGrid,
  Sword,
  Users,
  ShoppingBag,
  ShieldAlert,
  Frown,
  UserX,
  BadgeDollarSign,
  Pill,
  Hammer,
  FileQuestion,
  Construction,
  TrafficCone,
  Lightbulb,
  Footprints,
  Landmark,
  Waves,
  Trash2,
  Building,
  Droplets,
  Flame,
  Truck,
  Wind,
  Activity,
  Bug,
  Hospital,
  WavesIcon,
  Volume2,
  Trees,
  PowerOff,
  Cable,
  type LucideIcon,
} from "lucide-react";

export interface SubCategory {
  value: Enums<"report_category">; // ← changed from string
  label: string;
  icon: LucideIcon;
}

export interface Category {
  value: string;
  label: string;
  icon: LucideIcon;
  color: string;
  subCategories: SubCategory[];
}

export const categories: Category[] = [
  {
    value: "crime",
    label: "অপরাধ",
    icon: Siren,
    color: "red",
    subCategories: [
      { value: "murder", label: "হত্যা", icon: Sword },
      { value: "robbery", label: "ডাকাতি", icon: Users },
      { value: "theft", label: "চুরি", icon: ShoppingBag },
      { value: "rape", label: "যৌন নিপীড়ন", icon: ShieldAlert },
      { value: "assault", label: "মারধর", icon: Frown },
      { value: "threat", label: "হুমকি", icon: AlertOctagon },
      { value: "kidnapping", label: "অপহরণ", icon: UserX },
      { value: "fraud", label: "প্রতারণা", icon: BadgeDollarSign },
      { value: "drug", label: "মাদক", icon: Pill },
      { value: "vandalism", label: "ভাঙচুর", icon: Hammer },
      { value: "crime_other", label: "অন্যান্য অপরাধ", icon: FileQuestion },
    ],
  },
  {
    value: "urban",
    label: "নগর সমস্যা",
    icon: Building2,
    color: "blue",
    subCategories: [
      { value: "road_damage", label: "রাস্তার ক্ষতি", icon: Construction },
      { value: "traffic_light", label: "ট্রাফিক লাইট", icon: TrafficCone },
      { value: "street_light", label: "রাস্তার আলো", icon: Lightbulb },
      { value: "footpath", label: "ফুটপাথ সমস্যা", icon: Footprints },
      { value: "bridge_damage", label: "সেতু ক্ষতি", icon: Landmark },
      { value: "drainage", label: "ড্রেনেজ সমস্যা", icon: Waves },
      { value: "garbage", label: "ময়লা আবর্জনা", icon: Trash2 },
      { value: "public_property", label: "সরকারি সম্পদ", icon: Building },
      { value: "water_supply", label: "পানি সরবরাহ", icon: Droplets },
      { value: "gas_supply", label: "গ্যাস সরবরাহ", icon: Flame },
      { value: "urban_other", label: "অন্যান্য", icon: FileQuestion },
    ],
  },
  {
    value: "emergency",
    label: "জরুরি অবস্থা",
    icon: AlertOctagon,
    color: "orange",
    subCategories: [
      { value: "fire", label: "আগুন", icon: Flame },
      { value: "flood", label: "বন্যা", icon: WavesIcon },
      { value: "accident", label: "দুর্ঘটনা", icon: Truck },
      { value: "building_collapse", label: "ভবন ধস", icon: Building },
      { value: "gas_leak", label: "গ্যাস লিক", icon: Wind },
      { value: "emergency_other", label: "অন্যান্য জরুরি", icon: FileQuestion },
    ],
  },
  {
    value: "health",
    label: "স্বাস্থ্য",
    icon: HeartPulse,
    color: "pink",
    subCategories: [
      { value: "health_hazard", label: "স্বাস্থ্য ঝুঁকি", icon: Activity },
      { value: "epidemic", label: "মহামারী", icon: Bug },
      { value: "hospital_issue", label: "হাসপাতাল সমস্যা", icon: Hospital },
      {
        value: "health_other",
        label: "অন্যান্য স্বাস্থ্য",
        icon: FileQuestion,
      },
    ],
  },
  {
    value: "environment",
    label: "পরিবেশ",
    icon: Leaf,
    color: "green",
    subCategories: [
      { value: "air_pollution", label: "বায়ু দূষণ", icon: Wind },
      { value: "water_pollution", label: "পানি দূষণ", icon: Droplets },
      { value: "noise_pollution", label: "শব্দ দূষণ", icon: Volume2 },
      { value: "tree_cutting", label: "গাছ কাটা", icon: Trees },
      { value: "environment_other", label: "অন্যান্য", icon: FileQuestion },
    ],
  },
  {
    value: "power",
    label: "বিদ্যুৎ",
    icon: Zap,
    color: "yellow",
    subCategories: [
      { value: "power_outage", label: "বিদ্যুৎ বিভ্রাট", icon: PowerOff },
      { value: "power_other", label: "অন্যান্য বিদ্যুৎ", icon: Cable },
    ],
  },
  {
    value: "other",
    label: "অন্যান্য",
    icon: LayoutGrid,
    color: "gray",
    subCategories: [{ value: "other", label: "অন্যান্য", icon: FileQuestion }],
  },
];

export const colorMap: Record<
  string,
  { bg: string; border: string; text: string; selected: string; iconBg: string }
> = {
  red: {
    bg: "bg-red-50",
    border: "border-red-200",
    text: "text-red-700",
    selected: "bg-red-600 border-red-600",
    iconBg: "bg-red-100",
  },
  blue: {
    bg: "bg-blue-50",
    border: "border-blue-200",
    text: "text-blue-700",
    selected: "bg-blue-600 border-blue-600",
    iconBg: "bg-blue-100",
  },
  orange: {
    bg: "bg-orange-50",
    border: "border-orange-200",
    text: "text-orange-700",
    selected: "bg-orange-600 border-orange-600",
    iconBg: "bg-orange-100",
  },
  pink: {
    bg: "bg-pink-50",
    border: "border-pink-200",
    text: "text-pink-700",
    selected: "bg-pink-600 border-pink-600",
    iconBg: "bg-pink-100",
  },
  green: {
    bg: "bg-green-50",
    border: "border-green-200",
    text: "text-green-700",
    selected: "bg-green-600 border-green-600",
    iconBg: "bg-green-100",
  },
  yellow: {
    bg: "bg-yellow-50",
    border: "border-yellow-200",
    text: "text-yellow-700",
    selected: "bg-yellow-500 border-yellow-500",
    iconBg: "bg-yellow-100",
  },
  gray: {
    bg: "bg-gray-50",
    border: "border-gray-200",
    text: "text-gray-600",
    selected: "bg-gray-600 border-gray-600",
    iconBg: "bg-gray-100",
  },
};
