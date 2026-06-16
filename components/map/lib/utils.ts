import type { CGCPReport } from "../types/types";

export function haversineDistance(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function getMarkerColor(report: CGCPReport): string {
  if (report.is_emergency) return "#E24B4A";
  if (report.status === "resolved" || report.status === "closed")
    return "#1D9E75";
  return "#378ADD";
}

export function getStatusBadge(
  status: string,
  isEmergency: boolean,
): { label: string; color: string } {
  if (isEmergency) return { label: "জরুরি", color: "bg-red-100 text-red-700" };
  if (status === "resolved")
    return { label: "সমাধান", color: "bg-green-100 text-green-700" };
  if (status === "in_progress")
    return { label: "প্রক্রিয়াধীন", color: "bg-blue-100 text-blue-700" };
  if (status === "assigned")
    return { label: "নির্ধারিত", color: "bg-purple-100 text-purple-700" };
  return { label: "অপেক্ষমান", color: "bg-gray-100 text-gray-600" };
}

export function formatDistance(meters: number): string {
  return meters < 1000
    ? `${Math.round(meters)} মিটার`
    : `${(meters / 1000).toFixed(1)} কি.মি.`;
}
