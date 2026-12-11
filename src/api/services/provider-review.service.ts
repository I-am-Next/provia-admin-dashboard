import { axiosInstance } from "@/api/axios/axios-instance";

import type {
  CompleteSkillAssessmentRequest,
  ProviderSkillAssessment,
  ProviderVerification,
  ProviderVerificationAction,
  ScheduleSkillAssessmentRequest,
  SkillAssessmentStatus,
} from "@/api/types/provider-review.types";

export const providerReviewService = {
  async getPendingVerifications(): Promise<ProviderVerification[]> {
    const response = await axiosInstance.get<ProviderVerification[]>(
      "/admin/provider-verifications",
    );

    return response.data;
  },

  async reviewVerification(
    verificationId: string,
    action: ProviderVerificationAction,
    reason: string,
  ): Promise<ProviderVerification> {
    const response = await axiosInstance.post<ProviderVerification>(
      `/admin/provider-verifications/${verificationId}/${action}`,
      { reason },
    );

    return response.data;
  },

  async getSkillAssessments(
    status?: SkillAssessmentStatus,
  ): Promise<ProviderSkillAssessment[]> {
    const response = await axiosInstance.get<ProviderSkillAssessment[]>(
      "/admin/skill-assessments",
      { params: status ? { status } : undefined },
    );

    return response.data;
  },

  async getSkillAssessment(
    assessmentId: string,
  ): Promise<ProviderSkillAssessment> {
    const response = await axiosInstance.get<ProviderSkillAssessment>(
      `/admin/skill-assessments/${assessmentId}`,
    );

    return response.data;
  },

  async scheduleSkillAssessment(
    assessmentId: string,
    request: ScheduleSkillAssessmentRequest,
  ): Promise<ProviderSkillAssessment> {
    const response = await axiosInstance.post<ProviderSkillAssessment>(
      `/admin/skill-assessments/${assessmentId}/schedule`,
      request,
    );

    return response.data;
  },

  async startSkillAssessment(
    assessmentId: string,
  ): Promise<ProviderSkillAssessment> {
    const response = await axiosInstance.post<ProviderSkillAssessment>(
      `/admin/skill-assessments/${assessmentId}/start`,
    );

    return response.data;
  },

  async completeSkillAssessment(
    assessmentId: string,
    action: "verify" | "reject" | "require-reassessment",
    request: CompleteSkillAssessmentRequest,
  ): Promise<ProviderSkillAssessment> {
    const response = await axiosInstance.post<ProviderSkillAssessment>(
      `/admin/skill-assessments/${assessmentId}/${action}`,
      request,
    );

    return response.data;
  },
};
