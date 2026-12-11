"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { providerService } from "@/api/services/provider.service";

import type { ProviderActionRequest } from "@/api/types/provider.types";

import { providerQueryKeys } from "@/features/providers/hooks/use-providers";

export function useProviderDetails(providerProfileId: string, enabled = true) {
  return useQuery({
    queryKey: providerQueryKeys.detail(providerProfileId),
    queryFn: () => providerService.getProvider(providerProfileId),
    enabled: enabled && Boolean(providerProfileId),
    staleTime: 30_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

export function useProviderAccountHistory(
  providerProfileId: string,
  enabled = true,
) {
  return useQuery({
    queryKey: providerQueryKeys.accountHistory(providerProfileId),
    queryFn: () => providerService.getAccountStatusHistory(providerProfileId),
    enabled: enabled && Boolean(providerProfileId),
    staleTime: 30_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

export function useProviderVerificationHistory(
  providerProfileId: string,
  enabled = true,
) {
  return useQuery({
    queryKey: providerQueryKeys.verificationHistory(providerProfileId),
    queryFn: () => providerService.getVerificationHistory(providerProfileId),
    enabled: enabled && Boolean(providerProfileId),
    staleTime: 30_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

export function useSuspendProvider(providerProfileId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: ProviderActionRequest) =>
      providerService.suspendProvider(providerProfileId, request),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: providerQueryKeys.detail(providerProfileId),
        }),
        queryClient.invalidateQueries({
          queryKey: providerQueryKeys.accountHistory(providerProfileId),
        }),
        queryClient.invalidateQueries({
          queryKey: providerQueryKeys.all,
        }),
      ]);
    },
  });
}

export function useReactivateProvider(providerProfileId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: ProviderActionRequest) =>
      providerService.reactivateProvider(providerProfileId, request),

    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: providerQueryKeys.detail(providerProfileId),
        }),
        queryClient.invalidateQueries({
          queryKey: providerQueryKeys.accountHistory(providerProfileId),
        }),
        queryClient.invalidateQueries({
          queryKey: providerQueryKeys.all,
        }),
      ]);
    },
  });
}
