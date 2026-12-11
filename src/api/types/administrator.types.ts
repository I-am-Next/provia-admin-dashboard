export type AdminRole =
  | "SUPER_ADMIN"
  | "OPERATIONS_ADMIN"
  | "VERIFICATION_ADMIN"
  | "FINANCE_ADMIN"
  | "SUPPORT_ADMIN"
  | "CONTENT_MODERATOR"
  | "CATALOG_ADMIN"
  | "ANALYST";

export type AdminAccountStatus =
  | "INVITED"
  | "PENDING_ACTIVATION"
  | "ACTIVE"
  | "SUSPENDED"
  | "DEACTIVATED";

export type AdminInvitationStatus =
  | "PENDING"
  | "ACCEPTED"
  | "EXPIRED"
  | "REVOKED";

export interface AdminAccount {
  adminAccountId: string;
  authUserId: string;
  email: string;
  fullName: string;
  status: AdminAccountStatus;
  roles: AdminRole[];
  invitedBy: string | null;
  activatedAt: string | null;
  suspendedAt: string | null;
  deactivatedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAdminInvitationRequest {
  email: string;
  fullName: string;
  roles: AdminRole[];
}

export interface AdminInvitation {
  invitationId: string;
  email: string;
  fullName: string;
  roles: AdminRole[];
  status: AdminInvitationStatus;
  invitedBy: string;
  expiresAt: string;
  createdAt: string;
}

export interface AdminAccountActionRequest {
  reason: string;
}

export interface AdminRoleAssignmentRequest {
  role: AdminRole;
  reason: string;
}
