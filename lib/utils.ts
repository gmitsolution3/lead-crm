export { cn } from "cn";

export function formatDate(dateString: string | number | Date): string {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "Recently";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatDateTime(dateString: string | number | Date): string {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "Recently";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function formatShortDateTime(dateString: string | number | Date): string {
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return "Recently";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(date);
}

export function formatRelativeTime(dateString: string | number | Date): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

  if (diffInMinutes < 1) return "Just now";
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  if (diffInDays < 7) return `${diffInDays}d ago`;
  return formatDate(dateString);
}

export function extractWhatsAppDigits(raw: string): string {
  const trimmed = raw.trim();
  const waMatch = trimmed.match(/wa\.me\/(\d+)/i);
  let digits = waMatch ? waMatch[1] : trimmed.replace(/\D/g, "");
  if (/^01\d{9}$/.test(digits)) {
    digits = `88${digits}`;
  }
  return digits;
}

export function buildWhatsAppUrl(raw: string, text?: string): string {
  const digits = extractWhatsAppDigits(raw);
  const base = `https://web.whatsapp.com/send?phone=${digits}`;
  return text ? `${base}&text=${encodeURIComponent(text)}` : base;
}
