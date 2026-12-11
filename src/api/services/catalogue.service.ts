import { axiosInstance } from "@/api/axios/axios-instance";

import type {
  CatalogueCategory,
  CatalogueServiceItem,
  CatalogueSkill,
  ConfigureQualificationRequest,
  CreateCategoryRequest,
  CreateServiceRequest,
  CreateSkillRequest,
  ProviderSkillProposal,
  ReviewSkillProposalRequest,
  ServiceQualification,
  SkillProposalReviewResponse,
  UpdateCategoryRequest,
  UpdateServiceRequest,
} from "@/api/types/catalogue.types";

export const catalogueService = {
  // Categories
  async getCategories(active?: boolean): Promise<CatalogueCategory[]> {
    const response = await axiosInstance.get<CatalogueCategory[]>(
      "/admin/catalog/categories",
      { params: active === undefined ? undefined : { active } },
    );
    return response.data;
  },

  async createCategory(
    request: CreateCategoryRequest,
  ): Promise<CatalogueCategory> {
    const response = await axiosInstance.post<CatalogueCategory>(
      "/admin/catalog/categories",
      request,
    );
    return response.data;
  },

  async updateCategory(
    categoryId: string,
    request: UpdateCategoryRequest,
  ): Promise<CatalogueCategory> {
    const response = await axiosInstance.put<CatalogueCategory>(
      `/admin/catalog/categories/${categoryId}`,
      request,
    );
    return response.data;
  },

  async deactivateCategory(categoryId: string): Promise<void> {
    await axiosInstance.delete(`/admin/catalog/categories/${categoryId}`);
  },

  // Services
  async getServices(
    categoryId?: string,
    active?: boolean,
  ): Promise<CatalogueServiceItem[]> {
    const response = await axiosInstance.get<CatalogueServiceItem[]>(
      "/admin/catalog/services",
      {
        params: {
          ...(categoryId ? { categoryId } : {}),
          ...(active === undefined ? {} : { active }),
        },
      },
    );
    return response.data;
  },

  async createService(
    request: CreateServiceRequest,
  ): Promise<CatalogueServiceItem> {
    const response = await axiosInstance.post<CatalogueServiceItem>(
      "/admin/catalog/services",
      request,
    );
    return response.data;
  },

  async updateService(
    serviceItemId: string,
    request: UpdateServiceRequest,
  ): Promise<CatalogueServiceItem> {
    const response = await axiosInstance.put<CatalogueServiceItem>(
      `/admin/catalog/services/${serviceItemId}`,
      request,
    );
    return response.data;
  },

  async deactivateService(serviceItemId: string): Promise<void> {
    await axiosInstance.delete(`/admin/catalog/services/${serviceItemId}`);
  },

  // Canonical skills
  async getSkills(
    categoryId?: string,
    active?: boolean,
  ): Promise<CatalogueSkill[]> {
    const response = await axiosInstance.get<CatalogueSkill[]>(
      "/admin/catalog/skills",
      {
        params: {
          ...(categoryId ? { categoryId } : {}),
          ...(active === undefined ? {} : { active }),
        },
      },
    );
    return response.data;
  },

  async createSkill(
    categoryId: string,
    request: CreateSkillRequest,
  ): Promise<CatalogueSkill> {
    const response = await axiosInstance.post<CatalogueSkill>(
      `/admin/catalog/categories/${categoryId}/skills`,
      request,
    );
    return response.data;
  },

  async updateSkill(
    skillId: string,
    request: CreateSkillRequest,
  ): Promise<CatalogueSkill> {
    const response = await axiosInstance.put<CatalogueSkill>(
      `/admin/catalog/skills/${skillId}`,
      request,
    );
    return response.data;
  },

  async deactivateSkill(skillId: string): Promise<void> {
    await axiosInstance.delete(`/admin/catalog/skills/${skillId}`);
  },

  // Service qualification
  async getQualification(serviceItemId: string): Promise<ServiceQualification> {
    const response = await axiosInstance.get<ServiceQualification>(
      `/admin/catalog/services/${serviceItemId}/qualification`,
    );
    return response.data;
  },

  async configureQualification(
    serviceItemId: string,
    request: ConfigureQualificationRequest,
  ): Promise<ServiceQualification> {
    const response = await axiosInstance.put<ServiceQualification>(
      `/admin/catalog/services/${serviceItemId}/qualification`,
      request,
    );
    return response.data;
  },

  // Provider skill proposals
  async getSkillProposals(status?: string): Promise<ProviderSkillProposal[]> {
    const response = await axiosInstance.get<ProviderSkillProposal[]>(
      "/admin/catalog/skill-proposals",
      { params: status ? { status } : undefined },
    );
    return response.data;
  },

  async getSkillProposal(proposalId: string): Promise<ProviderSkillProposal> {
    const response = await axiosInstance.get<ProviderSkillProposal>(
      `/admin/catalog/skill-proposals/${proposalId}`,
    );
    return response.data;
  },

  async reviewSkillProposal(
    proposalId: string,
    request: ReviewSkillProposalRequest,
  ): Promise<SkillProposalReviewResponse> {
    const response = await axiosInstance.post<SkillProposalReviewResponse>(
      `/admin/catalog/skill-proposals/${proposalId}/review`,
      request,
    );
    return response.data;
  },
};
