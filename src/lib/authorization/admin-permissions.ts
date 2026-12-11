export const ADMIN_PERMISSIONS = {
  // Administrator management
  ADMIN_READ: "ADMIN_READ",
  ADMIN_INVITE: "ADMIN_INVITE",
  ADMIN_UPDATE: "ADMIN_UPDATE",
  ADMIN_SUSPEND: "ADMIN_SUSPEND",
  ADMIN_DEACTIVATE: "ADMIN_DEACTIVATE",
  ADMIN_ROLE_ASSIGN: "ADMIN_ROLE_ASSIGN",

  // User management
  USER_READ: "USER_READ",
  USER_SUSPEND: "USER_SUSPEND",
  USER_REACTIVATE: "USER_REACTIVATE",

  // Provider management
  PROVIDER_READ: "PROVIDER_READ",
  PROVIDER_SUSPEND: "PROVIDER_SUSPEND",
  PROVIDER_REINSTATE: "PROVIDER_REINSTATE",
  PROVIDER_VERIFY: "PROVIDER_VERIFY",

  // Catalogue
  CATALOG_READ: "CATALOG_READ",
  CATALOG_MANAGE: "CATALOG_MANAGE",

  // Booking — Phase 2
  BOOKING_READ: "BOOKING_READ",
  BOOKING_CANCEL: "BOOKING_CANCEL",
  BOOKING_INTERVENE: "BOOKING_INTERVENE",

  // Finance — Phase 2
  PAYMENT_READ: "PAYMENT_READ",
  REFUND_REQUEST: "REFUND_REQUEST",
  REFUND_APPROVE: "REFUND_APPROVE",
  WITHDRAWAL_REVIEW: "WITHDRAWAL_REVIEW",

  // Moderation
  MEDIA_REVIEW: "MEDIA_REVIEW",
  MEDIA_RESTRICT: "MEDIA_RESTRICT",
  MEDIA_RESTORE: "MEDIA_RESTORE",

  // Cases — Phase 2
  CASE_READ: "CASE_READ",
  CASE_MANAGE: "CASE_MANAGE",

  // Communications and reporting
  ANNOUNCEMENT_MANAGE: "ANNOUNCEMENT_MANAGE",
  REPORTS_READ: "REPORTS_READ",

  // Security
  AUDIT_READ: "AUDIT_READ",
  ACCESS_LOG_READ: "ACCESS_LOG_READ",
} as const;

export type AdminPermission =
  (typeof ADMIN_PERMISSIONS)[keyof typeof ADMIN_PERMISSIONS];

export function hasPermission(
  authorities: string[],
  permission: AdminPermission,
): boolean {
  return authorities.includes(permission);
}

export function hasAnyPermission(
  authorities: string[],
  permissions: AdminPermission[],
): boolean {
  if (permissions.length === 0) {
    return true;
  }

  return permissions.some((permission) =>
    hasPermission(authorities, permission),
  );
}

export function hasAllPermissions(
  authorities: string[],
  permissions: AdminPermission[],
): boolean {
  return permissions.every((permission) =>
    hasPermission(authorities, permission),
  );
}
