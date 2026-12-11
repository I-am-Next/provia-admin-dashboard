export type ProviderType = "INDIVIDUAL" | "BUSINESS";

export interface ProviderVerificationSummary {
  id: string;
  providerProfileId: string;
  identityDocumentMediaId: string | null;
  proofOfAddressMediaId: string | null;
  status: string;
  submittedAt: string | null;
  reviewedAt: string | null;
  reviewedBy: string | null;
  reviewNote: string | null;
}

export interface AdminProvider {
  providerProfileId: string;
  authUserId: string;
  providerType: ProviderType;
  firstName: string | null;
  lastName: string | null;
  displayName: string | null;
  businessName: string | null;
  email: string | null;
  phone: string | null;
  category: string | null;
  description: string | null;
  yearsOfExperience: number | null;
  identityVerified: boolean;
  accountActive: boolean;
  acceptingBookings: boolean;
  averageRating: number;
  ratingCount: number;
  profilePhotoMediaId: string | null;
  businessLogoMediaId: string | null;
  createdAt: string;
  latestVerification: ProviderVerificationSummary | null;
}

export interface AdminProviderPage {
  content: AdminProvider[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface ProviderAccountStatusHistory {
  id: string;
  providerProfileId: string;
  accountActive: boolean;
  reason: string;
  changedBy: string;
  changedAt: string;
}

export interface ProviderVerificationHistory {
  id: string;
  providerProfileId: string;
  identityDocumentMediaId: string | null;
  proofOfAddressMediaId: string | null;
  status: string;
  submittedAt: string | null;
  reviewedAt: string | null;
  reviewedBy: string | null;
  reviewNote: string | null;
}

export interface ProviderActionRequest {
  reason: string;
}

export type ProviderSortField =
  | "createdAt"
  | "displayName"
  | "email"
  | "averageRating"
  | "ratingCount";

export type SortDirection = "asc" | "desc";

export interface ProviderDirectoryParams {
  q?: string;
  accountActive?: boolean;
  identityVerified?: boolean;
  providerType?: ProviderType;
  category?: string;
  page?: number;
  size?: number;
  sortBy?: ProviderSortField;
  direction?: SortDirection;
}
