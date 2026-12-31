// Joins class names for the shadcn/ui components in components/ui; a later
// Tailwind utility replaces an earlier one of the same kind.
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
