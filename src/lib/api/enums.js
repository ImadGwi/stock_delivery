export const EUserRole = Object.freeze({
  ADMIN: "admin",
  MANAGER: "manager",
  DRIVER: "driver",
  USER: "user",
});

/**
 * Role -> destination path mapping (user: path).
 */
export const ROLE_PATHS = Object.freeze({
  [EUserRole.ADMIN]: "/admin/dashboard",
  [EUserRole.MANAGER]: "/manager/dashboard",
  [EUserRole.DRIVER]: "/driver/deliveries",
  [EUserRole.USER]: "/user/dashboard",
});

export function getRoleRedirectPath(role) {
  return ROLE_PATHS[role?.toLowerCase()] ?? null;
}
