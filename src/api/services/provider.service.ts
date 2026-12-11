import { axiosInstance } from "@/api/axios/axios-instance";

import type {
  AdminProvider,
  AdminProviderPage,
  ProviderAccountStatusHistory,
  ProviderActionRequest,
  ProviderDirectoryParams,
  ProviderVerificationHistory,
} from "@/api/types/provider.types";

export const providerService = {
  async getProviders(
    params: ProviderDirectoryParams,
  ): Promise<AdminProviderPage> {
    const response = await axiosInstance.get<AdminProviderPage>(
      "/admin/providers",
      { params },
    );

    return response.data;
  },

  async getProvider(providerProfileId: string): Promise<AdminProvider> {
    const response = await axiosInstance.get<AdminProvider>(
      `/admin/providers/${providerProfileId}`,
    );

    return response.data;
  },

  async getAccountStatusHistory(
    providerProfileId: string,
  ): Promise<ProviderAccountStatusHistory[]> {
    const response = await axiosInstance.get<ProviderAccountStatusHistory[]>(
      `/admin/providers/${providerProfileId}/account-status-history`,
    );

    return response.data;
  },

  async getVerificationHistory(
    providerProfileId: string,
  ): Promise<ProviderVerificationHistory[]> {
    const response = await axiosInstance.get<ProviderVerificationHistory[]>(
      `/admin/providers/${providerProfileId}/verification-history`,
    );

    return response.data;
  },

  async suspendProvider(
    providerProfileId: string,
    request: ProviderActionRequest,
  ): Promise<AdminProvider> {
    const response = await axiosInstance.patch<AdminProvider>(
      `/admin/providers/${providerProfileId}/suspend`,
      request,
    );

    return response.data;
  },

  async reactivateProvider(
    providerProfileId: string,
    request: ProviderActionRequest,
  ): Promise<AdminProvider> {
    const response = await axiosInstance.patch<AdminProvider>(
      `/admin/providers/${providerProfileId}/reactivate`,
      request,
    );

    return response.data;
  },
};
