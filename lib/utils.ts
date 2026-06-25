import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 64);
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function firstName(name: string): string {
  const part = name.trim().split(/\s+/)[0];
  return part || name;
}

const AVATAR_PALETTE = [
  { bg: "#fce7f3", text: "#be185d", ring: "#f9a8d4" },
  { bg: "#dbeafe", text: "#1d4ed8", ring: "#93c5fd" },
  { bg: "#d1fae5", text: "#047857", ring: "#6ee7b7" },
  { bg: "#fef3c7", text: "#b45309", ring: "#fcd34d" },
  { bg: "#ede9fe", text: "#6d28d9", ring: "#c4b5fd" },
  { bg: "#ffedd5", text: "#c2410c", ring: "#fdba74" },
  { bg: "#e0f2fe", text: "#0369a1", ring: "#7dd3fc" },
  { bg: "#f3e8ff", text: "#7e22ce", ring: "#d8b4fe" },
];

export function avatarColor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return AVATAR_PALETTE[Math.abs(hash) % AVATAR_PALETTE.length];
}
