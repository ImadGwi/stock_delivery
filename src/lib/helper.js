import { getOrderStatus } from "@/lib/enums";
import { toast } from "sonner";

function toValidDate(dateInput) {
  if (!dateInput) return null;
  const date = dateInput instanceof Date ? dateInput : new Date(dateInput);
  return Number.isNaN(date.getTime()) ? null : date;
}

/**
 * Formats a date into a locale-aware short date string (e.g. "27/11/2026").
 */
export function formatDate(dateInput, locale = "fr") {
  const date = toValidDate(dateInput);
  if (!date) return "—";

  const intlLocale = locale === "ar" ? "ar-DZ" : "fr-FR";
  return new Intl.DateTimeFormat(intlLocale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(date);
}

/**
 * Formats a date and time into a locale-aware string (e.g. "27/11/2026 14:30").
 */
export function formatDateTime(dateInput, locale = "fr") {
  const date = toValidDate(dateInput);
  if (!date) return "—";

  const intlLocale = locale === "ar" ? "ar-DZ" : "fr-FR";
  return new Intl.DateTimeFormat(intlLocale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

/**
 * Returns a relative time string (e.g. "il y a 3 heures").
 */
export function timeAgo(dateInput, locale = "fr") {
  const date = toValidDate(dateInput);
  if (!date) return "—";

  const diffSeconds = Math.round((date.getTime() - Date.now()) / 1000);
  const absSeconds = Math.abs(diffSeconds);
  const rtf = new Intl.RelativeTimeFormat(locale === "ar" ? "ar" : "fr", {
    numeric: "auto",
  });

  if (absSeconds < 60) return rtf.format(diffSeconds, "second");
  const diffMinutes = Math.round(diffSeconds / 60);
  if (Math.abs(diffMinutes) < 60) return rtf.format(diffMinutes, "minute");
  const diffHours = Math.round(diffMinutes / 60);
  if (Math.abs(diffHours) < 24) return rtf.format(diffHours, "hour");
  const diffDays = Math.round(diffHours / 24);
  return rtf.format(diffDays, "day");
}

/**
 * Truncates long text cleanly with an ellipsis.
 */
export function truncate(str, maxLength = 40) {
  if (!str) return "";
  const text = String(str);
  return text.length > maxLength ? `${text.slice(0, maxLength)}…` : text;
}

/**
 * Returns semantic Tailwind badge classes for an order status value.
 */
export function getStatusBadgeClasses(statusValue) {
  return getOrderStatus(statusValue).badgeClass;
}

export const PHONE_REGEX = /^0(5|6|7)\d{8}$/;

/**
 * Opens any URL in a new browser tab safely.
 */
export function openInNewTab(url) {
  if (!url || typeof window === "undefined") return;
  window.open(url, "_blank", "noopener,noreferrer");
}

/**
 * Returns true when a server deadline (ISO string or timestamp) has passed.
 */
export function isDeadlinePassed(deadline) {
  if (!deadline) return true;
  const date = toValidDate(deadline);
  if (!date) return true;
  return Date.now() > date.getTime();
}

export const PRODUCT_FALLBACK_IMAGE = "/placeholder/product.png";

/**
 * Global client-side cache TTL (10 minutes).
 */
export const CLIENT_CACHE_TTL_MS = 10 * 60 * 1000;

/**
 * Checks whether an image URL starts with http:// or https://.
 */
export function validateImageUrl(url) {
  if (typeof url !== "string") return false;
  const trimmed = url.trim();
  return trimmed.startsWith("https://") || trimmed.startsWith("http://");
}

/**
 * Returns the trimmed URL when valid, or the fallback image from /public.
 */
export function getProductImageUrl(url) {
  return validateImageUrl(url) ? url.trim() : PRODUCT_FALLBACK_IMAGE;
}

/**
 * Computes client-side invoice summary stats (not sent to backend).
 */
export function computeInvoiceStats(items = []) {
  const nbProducts = items.length;
  let totalQuantity = 0;
  let totalPrice = 0;
  for (const item of items) {
    const qty = Number(item?.quantity) || 0;
    const price = Number(item?.unitPrice ?? item?.sellPrice) || 0;
    totalQuantity += qty;
    totalPrice += qty * price;
  }
  return { nbProducts, totalQuantity, totalPrice };
}
export const copyToClipboard = async (text, successMessage) => {
  if (!text || String(text).trim() === "") return;
  try {
    await navigator.clipboard.writeText(String(text));
    const lang =
      typeof document !== "undefined" ? document.documentElement.lang : "fr";
    const fallback =
      lang === "ar" ? "تم النسخ بنجاح" : "Copié dans le presse-papiers";
    toast.success(successMessage || fallback);
  } catch (error) {
    console.error("Failed to copy:", error);
  }
};