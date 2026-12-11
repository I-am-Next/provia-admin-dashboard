"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { catalogueService } from "@/api/services/catalogue.service";

import type {
  ConfigureQualificationRequest,
  CreateCategoryRequest,
  CreateServiceRequest,
  CreateSkillRequest,
  ReviewSkillProposalRequest,
  UpdateCategoryRequest,
  UpdateServiceRequest,
} from "@/api/types/catalogue.types";

export const catalogueKeys = {
  all: ["catalogue"] as const,
  categories: (active?: boolean) =>
    [...catalogueKeys.all, "categories", active ?? "ALL"] as const,
  services: (categoryId?: string, active?: boolean) =>
    [
      ...catalogueKeys.all,
      "services",
      categoryId ?? "ALL",
      active ?? "ALL",
    ] as const,
  skills: (categoryId?: string, active?: boolean) =>
    [
      ...catalogueKeys.all,
      "skills",
      categoryId ?? "ALL",
      active ?? "ALL",
    ] as const,
  qualification: (serviceItemId: string) =>
    [...catalogueKeys.all, "qualification", serviceItemId] as const,
  proposals: (status?: string) =>
    [...catalogueKeys.all, "proposals", status ?? "ALL"] as const,
  proposal: (proposalId: string) =>
    [...catalogueKeys.all, "proposal", proposalId] as const,
};

export function useCatalogueCategories(active?: boolean, enabled = true) {
  return useQuery({
    queryKey: catalogueKeys.categories(active),
    queryFn: () => catalogueService.getCategories(active),
    enabled,
    staleTime: 30_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

export function useCatalogueServices(
  categoryId?: string,
  active?: boolean,
  enabled = true,
) {
  return useQuery({
    queryKey: catalogueKeys.services(categoryId, active),
    queryFn: () => catalogueService.getServices(categoryId, active),
    enabled,
    staleTime: 30_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

export function useCatalogueSkills(
  categoryId?: string,
  active?: boolean,
  enabled = true,
) {
  return useQuery({
    queryKey: catalogueKeys.skills(categoryId, active),
    queryFn: () => catalogueService.getSkills(categoryId, active),
    enabled,
    staleTime: 30_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

export function useServiceQualification(serviceItemId: string, enabled = true) {
  return useQuery({
    queryKey: catalogueKeys.qualification(serviceItemId),
    queryFn: () => catalogueService.getQualification(serviceItemId),
    enabled: enabled && Boolean(serviceItemId),
    staleTime: 30_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

export function useSkillProposals(status?: string, enabled = true) {
  return useQuery({
    queryKey: catalogueKeys.proposals(status),
    queryFn: () => catalogueService.getSkillProposals(status),
    enabled,
    staleTime: 20_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

export function useSkillProposal(proposalId: string, enabled = true) {
  return useQuery({
    queryKey: catalogueKeys.proposal(proposalId),
    queryFn: () => catalogueService.getSkillProposal(proposalId),
    enabled: enabled && Boolean(proposalId),
    staleTime: 20_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

function useCatalogueMutation<TVariables, TResult>(
  mutationFn: (variables: TVariables) => Promise<TResult>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: catalogueKeys.all });
    },
  });
}

export function useCreateCategory() {
  return useCatalogueMutation((request: CreateCategoryRequest) =>
    catalogueService.createCategory(request),
  );
}

export function useUpdateCategory() {
  return useCatalogueMutation(
    ({
      categoryId,
      request,
    }: {
      categoryId: string;
      request: UpdateCategoryRequest;
    }) => catalogueService.updateCategory(categoryId, request),
  );
}

export function useDeactivateCategory() {
  return useCatalogueMutation((categoryId: string) =>
    catalogueService.deactivateCategory(categoryId),
  );
}

export function useCreateService() {
  return useCatalogueMutation((request: CreateServiceRequest) =>
    catalogueService.createService(request),
  );
}

export function useUpdateService() {
  return useCatalogueMutation(
    ({
      serviceItemId,
      request,
    }: {
      serviceItemId: string;
      request: UpdateServiceRequest;
    }) => catalogueService.updateService(serviceItemId, request),
  );
}

export function useDeactivateService() {
  return useCatalogueMutation((serviceItemId: string) =>
    catalogueService.deactivateService(serviceItemId),
  );
}

export function useCreateSkill() {
  return useCatalogueMutation(
    ({
      categoryId,
      request,
    }: {
      categoryId: string;
      request: CreateSkillRequest;
    }) => catalogueService.createSkill(categoryId, request),
  );
}

export function useUpdateSkill() {
  return useCatalogueMutation(
    ({ skillId, request }: { skillId: string; request: CreateSkillRequest }) =>
      catalogueService.updateSkill(skillId, request),
  );
}

export function useDeactivateSkill() {
  return useCatalogueMutation((skillId: string) =>
    catalogueService.deactivateSkill(skillId),
  );
}

export function useConfigureQualification() {
  return useCatalogueMutation(
    ({
      serviceItemId,
      request,
    }: {
      serviceItemId: string;
      request: ConfigureQualificationRequest;
    }) => catalogueService.configureQualification(serviceItemId, request),
  );
}

export function useReviewSkillProposal() {
  return useCatalogueMutation(
    ({
      proposalId,
      request,
    }: {
      proposalId: string;
      request: ReviewSkillProposalRequest;
    }) => catalogueService.reviewSkillProposal(proposalId, request),
  );
}
