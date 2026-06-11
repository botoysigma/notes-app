import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { AccentColor } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** Strip HTML to plain text, preserving line breaks between blocks. */
export function htmlToText(html: string): string {
  if (!html) return "";
  let text = html
    .replace(/<\s*br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|h[1-6]|li|blockquote|ul|ol)\s*>/gi, "\n")
    .replace(/<[^>]+>/g, "");

  if (typeof document !== "undefined") {
    const el = document.createElement("textarea");
    el.innerHTML = text;
    text = el.value;
  } else {
    text = text
      .replace(/&nbsp;/g, " ")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&#39;/g, "'")
      .replace(/&quot;/g, '"');
  }

  return text
    .replace(/[ \t]+/g, " ")
    .replace(/\n{2,}/g, "\n")
    .replace(/^\n+|\n+$/g, "")
    .replace(/[ \t]*\n[ \t]*/g, "\n");
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function readingTime(words: number): string {
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
}

export function deriveTitle(plainText: string): string {
  const firstLine = plainText.split("\n").map((l) => l.trim()).find(Boolean);
  return (firstLine ?? "").slice(0, 80);
}

export function previewText(plainText: string, title: string): string {
  const body = plainText.replace(title, "").trim();
  return body.slice(0, 160) || "No additional text";
}

export function formatRelativeTime(ts: number): string {
  const diff = Date.now() - ts;
  const sec = Math.round(diff / 1000);
  const min = Math.round(sec / 60);
  const hr = Math.round(min / 60);
  const day = Math.round(hr / 24);

  if (sec < 45) return "Just now";
  if (min < 60) return `${min}m ago`;
  if (hr < 24) return `${hr}h ago`;
  if (day === 1) return "Yesterday";
  if (day < 7) return `${day}d ago`;

  const date = new Date(ts);
  const now = new Date();
  const opts: Intl.DateTimeFormatOptions =
    date.getFullYear() === now.getFullYear()
      ? { month: "short", day: "numeric" }
      : { month: "short", day: "numeric", year: "numeric" };
  return date.toLocaleDateString(undefined, opts);
}

export function formatFullDate(ts: number): string {
  return new Date(ts).toLocaleString(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function daysUntil(ts: number, retentionDays: number): number {
  const expiry = ts + retentionDays * 24 * 60 * 60 * 1000;
  return Math.max(0, Math.ceil((expiry - Date.now()) / (24 * 60 * 60 * 1000)));
}

export const ACCENT_HEX: Record<AccentColor, string> = {
  amber: "#ff9f0a",
  blue: "#0a84ff",
  purple: "#bf5af2",
  pink: "#ff375f",
  green: "#30d158",
  red: "#ff453a",
};

export const ACCENT_SOFT: Record<AccentColor, string> = {
  amber: "rgba(255, 159, 10, 0.14)",
  blue: "rgba(10, 132, 255, 0.14)",
  purple: "rgba(191, 90, 242, 0.14)",
  pink: "rgba(255, 55, 95, 0.14)",
  green: "rgba(48, 209, 88, 0.14)",
  red: "rgba(255, 69, 58, 0.14)",
};

export const FOLDER_EMOJIS = [
  "📁", "📒", "📝", "💡", "🚀", "🎯", "🌱", "📚", "💼", "🎨",
  "🏠", "✈️", "🍳", "💪", "🎵", "❤️", "⭐️", "🔥", "🌙", "☕️",
];

export function highlightMatch(text: string, query: string): string {
  if (!query.trim()) return escapeHtml(text);
  const safe = escapeHtml(text);
  const escaped = query.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return safe.replace(
    new RegExp(`(${escaped})`, "gi"),
    '<mark class="bg-accent-soft text-ink rounded px-0.5">$1</mark>',
  );
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
