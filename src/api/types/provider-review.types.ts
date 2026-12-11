export type ProviderVerificationStatus =
  | "PENDING_REVIEW"
  | "VERIFIED"
  | "REJECTED"
  | "RESUBMISSION_REQUIRED"
  | "SUSPENDED";

export interface ProviderVerification {
  id: string;
  providerProfileId: string;
  identityDocumentMediaId: string | null;
  proofOfAddressMediaId: string | null;
  status: ProviderVerificationStatus;
  submittedAt: string | null;
  reviewedAt: string | null;
  reviewedBy: string | null;
  reviewNote: string | null;
}

export type ProviderVerificationAction =
  | "approve"
  | "reject"
  | "request-resubmission"
  | "suspend"
  | "reinstate";

export type SkillAssessmentStatus =
  | "PENDING_SCHEDULING"
  | "SCHEDULED"
  | "IN_PROGRESS"
  | "VERIFIED"
  | "REJECTED"
  | "REASSESSMENT_REQUIRED";

export type SkillAssessmentType =
  | "PRACTICAL"
  | "PRACTICAL_AND_INTERVIEW"
  | "PRACTICAL_AND_DOCUMENT_REVIEW";

export interface ProviderSkillAssessment {
  id: string;
  providerProfileId: string;
  providerAuthUserId: string;
  providerDisplayName: string;
  previousAssessmentId: string | null;
  assessmentType: SkillAssessmentType;
  assessedSkills: string[];
  evidenceMediaIds: string[];
  status: SkillAssessmentStatus;
  outcome: "PASS" | "FAIL" | "NEEDS_REASSESSMENT" | null;
  assessorUserId: string | null;
  scheduledAt: string | null;
  startedAt: string | null;
  completedAt: string | null;
  assessmentNotes: string | null;
  reassessmentDueDate: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ScheduleSkillAssessmentRequest {
  scheduledAt: string;
}

export interface CompleteSkillAssessmentRequest {
  assessmentNotes: string;
  evidenceMediaIds: string[];
  reassessmentDueDate?: string | null;
}
