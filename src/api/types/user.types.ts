import type { PageResponse } from "@/api/types/pagination";

export type PlatformUserRole = "USER" | "PROVIDER" | "ADMIN";

export interface AdminUserProfile {
  userId: string;
  email: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  country: string | null;
  state: string | null;
  city: string | null;
  area: string | null;
  latitude: number | null;
  longitude: number | null;
  memberSince: string | null;
  locationUpdatedAt: string | null;
}

export interface PlatformUser {
  userId: string;
  fullName: string;
  email: string;
  roles: PlatformUserRole[];
  enabled: boolean;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
  profile: AdminUserProfile | null;
}

export type PlatformUserPage = PageResponse<PlatformUser>;

export interface UserDirectoryParams {
  search?: string;
  role?: PlatformUserRole;
  enabled?: boolean;
  emailVerified?: boolean;
  page?: number;
  size?: number;
}

export interface UserAccountActionRequest {
  reason: string;
}
