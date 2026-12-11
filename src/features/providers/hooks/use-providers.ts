"use client";

import { useQuery } from "@tanstack/react-query";

import { providerService } from "@/api/services/provider.service";

import type { ProviderDirectoryParams } from "@/api/types/provider.types";

export const providerQueryKeys = {
  all: ["providers"] as const,

  directory: (params: ProviderDirectoryParams) =>
    [...providerQueryKeys.all, "directory", params] as const,

  detail: (providerProfileId: string) =>
    [...providerQueryKeys.all, "detail", providerProfileId] as const,

  accountHistory: (providerProfileId: string) =>
    [...providerQueryKeys.all, "account-history", providerProfileId] as const,

  verificationHistory: (providerProfileId: string) =>
    [
      ...providerQueryKeys.all,
      "verification-history",
      providerProfileId,
    ] as const,
};

export function useProviders(params: ProviderDirectoryParams, enabled = true) {
  return useQuery({
    queryKey: providerQueryKeys.directory(params),
    queryFn: () => providerService.getProviders(params),
    enabled,
    staleTime: 30_000,
    retry: 1,
    refetchOnWindowFocus: false,
    placeholderData: (previousData) => previousData,
  });
}
