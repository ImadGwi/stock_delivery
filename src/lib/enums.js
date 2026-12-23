export const EUserRole = Object.freeze({
  ADMIN: "admin",
  STOCKER: "stocker",
  CUSTOMER: "customer",
});

/**
 * Role -> default destination path mapping (role: path).
 */
export const ROLE_PATHS = Object.freeze({
  [EUserRole.ADMIN]: "/admin/dashboard",
  [EUserRole.STOCKER]: "/stocker/dashboard",
  [EUserRole.CUSTOMER]: "/customer/dashboard",
});

export function getRoleRedirectPath(role) {
  return ROLE_PATHS[role?.toLowerCase()] ?? null;
}

/**
 * Order status enum with semantic theme badge classes.
 */
export const EOrderStatus = Object.freeze({
  PENDING: {
    value: 0,
    key: "pending",
    label: "En attente",
    badgeClass: "bg-warning/15 text-warning border-warning/30",
    dotClass: "bg-warning",
  },
  IN_PREPARATION: {
    value: 1,
    key: "inPreparation",
    label: "En préparation",
    badgeClass: "bg-primary/20 text-primary-foreground border-primary/40",
    dotClass: "bg-primary",
  },
  COMPLETED: {
    value: 2,
    key: "completed",
    label: "Terminé",
    badgeClass: "bg-success/15 text-success border-success/30",
    dotClass: "bg-success",
  },
  DELIVERED: {
    value: 3,
    key: "delivered",
    label: "Livré",
    badgeClass: "bg-secondary/15 text-secondary border-secondary/30",
    dotClass: "bg-secondary",
  },
  CANCELLED: {
    value: 4,
    key: "cancelled",
    label: "Annulé",
    badgeClass: "bg-danger/15 text-danger border-danger/30",
    dotClass: "bg-danger",
  },
});

/**
 * Resolves an order status entry from an integer (0..4) or string key/label.
 * Defaults to EOrderStatus.PENDING when unmatched.
 */
export function getOrderStatus(value) {
  if (value === null || value === undefined) return EOrderStatus.PENDING;

  const numeric = Number(value);
  if (!Number.isNaN(numeric) && Number.isInteger(numeric)) {
    const byNum = Object.values(EOrderStatus).find((s) => s.value === numeric);
    if (byNum) return byNum;
  }

  const normalize = (str) =>
    String(str)
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();

  const target = normalize(value);
  return (
    Object.values(EOrderStatus).find(
      (s) => normalize(s.key) === target || normalize(s.label) === target
    ) ?? EOrderStatus.PENDING
  );
}



export const DASHBOARD_PERIODS = Object.freeze([
  "1d",
  "7d",
  "1m",
  "3m",
  "6m",
  "12m",
  "all",
]);

/**
 * Payment status enum with semantic theme badge classes (no hardcoded colors).
 */
export const EPaymentStatus = Object.freeze({
  PAID: {
    value: true,
    key: "paid",
    badgeClass: "bg-success/15 text-success border-success/30",
    dotClass: "bg-success",
  },
  UNPAID: {
    value: false,
    key: "unpaid",
    badgeClass: "bg-danger-surface text-danger border-danger/30",
    dotClass: "bg-danger",
  },
});

export function getPaymentStatus(isPaid) {
  return isPaid ? EPaymentStatus.PAID : EPaymentStatus.UNPAID;
}