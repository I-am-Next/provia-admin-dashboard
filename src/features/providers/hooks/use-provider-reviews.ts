"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { providerReviewService } from "@/api/services/provider-review.service";

import type {
  CompleteSkillAssessmentRequest,
  ProviderVerificationAction,
  ScheduleSkillAssessmentRequest,
  SkillAssessmentStatus,
} from "@/api/types/provider-review.types";

export const providerReviewKeys = {
  all: ["provider-reviews"] as const,
  verifications: () => [...providerReviewKeys.all, "verifications"] as const,
  assessments: (status?: SkillAssessmentStatus) =>
    [...providerReviewKeys.all, "assessments", status ?? "ALL"] as const,
  assessment: (id: string) =>
    [...providerReviewKeys.all, "assessment", id] as const,
};

export function usePendingProviderVerifications(enabled = true) {
  return useQuery({
    queryKey: providerReviewKeys.verifications(),
    queryFn: () => providerReviewService.getPendingVerifications(),
    enabled,
    staleTime: 20_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

export function useReviewProviderVerification() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      verificationId,
      action,
      reason,
    }: {
      verificationId: string;
      action: ProviderVerificationAction;
      reason: string;
    }) =>
      providerReviewService.reviewVerification(verificationId, action, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: providerReviewKeys.verifications(),
      });
      queryClient.invalidateQueries({
        queryKey: ["providers"],
      });
    },
  });
}

export function useSkillAssessments(
  status?: SkillAssessmentStatus,
  enabled = true,
) {
  return useQuery({
    queryKey: providerReviewKeys.assessments(status),
    queryFn: () => providerReviewService.getSkillAssessments(status),
    enabled,
    staleTime: 20_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

export function useSkillAssessment(assessmentId: string, enabled = true) {
  return useQuery({
    queryKey: providerReviewKeys.assessment(assessmentId),
    queryFn: () => providerReviewService.getSkillAssessment(assessmentId),
    enabled: enabled && Boolean(assessmentId),
    staleTime: 15_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

export function useScheduleSkillAssessment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      assessmentId,
      request,
    }: {
      assessmentId: string;
      request: ScheduleSkillAssessmentRequest;
    }) => providerReviewService.scheduleSkillAssessment(assessmentId, request),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: providerReviewKeys.assessment(variables.assessmentId),
      });
      queryClient.invalidateQueries({
        queryKey: providerReviewKeys.all,
      });
    },
  });
}

export function useStartSkillAssessment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (assessmentId: string) =>
      providerReviewService.startSkillAssessment(assessmentId),
    onSuccess: (_, assessmentId) => {
      queryClient.invalidateQueries({
        queryKey: providerReviewKeys.assessment(assessmentId),
      });
      queryClient.invalidateQueries({
        queryKey: providerReviewKeys.all,
      });
    },
  });
}

export function useCompleteSkillAssessment() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      assessmentId,
      action,
      request,
    }: {
      assessmentId: string;
      action: "verify" | "reject" | "require-reassessment";
      request: CompleteSkillAssessmentRequest;
    }) =>
      providerReviewService.completeSkillAssessment(
        assessmentId,
        action,
        request,
      ),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: providerReviewKeys.assessment(variables.assessmentId),
      });
      queryClient.invalidateQueries({
        queryKey: providerReviewKeys.all,
      });
      queryClient.invalidateQueries({
        queryKey: ["providers"],
      });
    },
  });
}
