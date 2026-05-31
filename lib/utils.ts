import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Tailwind class merging utility.
 * conditional ও conflicting classes  merge
 *
 * @example
 * cn("px-4 text-sm", isActive && "bg-green-500", "px-2")
 * "text-sm bg-green-500 px-2"
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
