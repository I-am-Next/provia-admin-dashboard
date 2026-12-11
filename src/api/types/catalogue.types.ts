export interface CatalogueCategory {
  id: string;
  name: string;
  description: string | null;
  active: boolean;
  services: CatalogueServiceItem[];
}

export interface CatalogueServiceItem {
  id: string;
  name: string;
  description: string | null;
  categoryId: string;
  categoryName: string;
  active: boolean;
  qualificationRule: string | null;
  requiredSkills: CatalogueSkill[];
}

export interface CatalogueSkill {
  id: string;
  categoryId: string;
  name: string;
  description: string | null;
  active: boolean;
}

export interface ServiceQualification {
  serviceItemId: string;
  qualificationRule: string;
  requiredSkills: CatalogueSkill[];
}

export interface ProviderSkillProposal {
  id: string;
  providerId: string;
  categoryId: string;
  proposedSkillName: string;
  description: string | null;
  status: ProviderSkillProposalStatus;
  canonicalSkillId: string | null;
  reviewerUserId: string | null;
  reviewNote: string | null;
  createdAt: string;
  updatedAt: string;
}

export type ProviderSkillProposalStatus =
  | "PENDING_REVIEW"
  | "APPROVED"
  | "REJECTED"
  | "DUPLICATE";

export type SkillProposalDecision = "APPROVED" | "REJECTED" | "DUPLICATE";

export interface CreateCategoryRequest {
  name: string;
  description: string;
}

export interface UpdateCategoryRequest {
  name: string;
  description: string;
}

export interface CreateServiceRequest {
  name: string;
  description: string;
  categoryId: string;
}

export interface UpdateServiceRequest {
  name: string;
  description: string;
  categoryId: string;
}

export interface CreateSkillRequest {
  categoryId: string;
  name: string;
  description: string;
}

export interface ConfigureQualificationRequest {
  skillIds: string[];
  qualificationRule: string;
}

export interface ReviewSkillProposalRequest {
  status: SkillProposalDecision;
  canonicalSkillId: string | null;
  reviewNote: string;
}

export interface SkillProposalReviewResponse {
  proposalId: string;
  status: ProviderSkillProposalStatus;
  canonicalSkillId: string | null;
}
