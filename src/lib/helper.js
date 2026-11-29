import { getOrderStatus } from "@/lib/api/enums";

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
export const DEFAULT_CUSTOMER_CREDIT_LIMIT = 200000;

/**
 * Validates an Algerian mobile phone number (05/06/07 + 8 digits).
 * Empty values are allowed when `optional` is true.
 */
export function isValidPhone(phone, { optional = true } = {}) {
  if (phone === undefined || phone === null || String(phone).trim() === "") {
    return optional;
  }
  return PHONE_REGEX.test(String(phone).trim());
}

/**
 * Validates customer creation/update fields.
 * Server-controlled fields (customerId, totalAmount, currentAmount, orderCount, createdAt, updatedAt)
 * and password hashing are handled on the backend.
 */
export function validateCustomerInput(input = {}, { isEdit = false } = {}) {
  const errors = {};

  if (!input.name || String(input.name).trim() === "") {
    errors.name = "nameRequired";
  }

  if (!isValidPhone(input.phone, { optional: true })) {
    errors.phone = "invalidPhone";
  }

  if (!isEdit) {
    if (!input.username || String(input.username).trim() === "") {
      errors.username = "usernameRequired";
    }
    if (!input.password || String(input.password) === "") {
      errors.password = "passwordRequired";
    }
  }

  if (
    input.creditLimit !== undefined &&
    input.creditLimit !== null &&
    input.creditLimit !== ""
  ) {
    const limit = Number(input.creditLimit);
    if (!Number.isFinite(limit) || limit < 0) {
      errors.creditLimit = "invalidCreditLimit";
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
