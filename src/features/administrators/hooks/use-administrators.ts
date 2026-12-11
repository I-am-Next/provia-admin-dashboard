"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { administratorService } from "@/api/services/administrator.service";

import type {
  AdminAccountActionRequest,
  AdminRoleAssignmentRequest,
  CreateAdminInvitationRequest,
} from "@/api/types/administrator.types";

export const administratorQueryKeys = {
  all: ["administrators"] as const,
  directory: () => [...administratorQueryKeys.all, "directory"] as const,
  detail: (id: string) =>
    [...administratorQueryKeys.all, "detail", id] as const,
};

export const invitationQueryKeys = {
  all: ["admin-invitations"] as const,
  detail: (id: string) => [...invitationQueryKeys.all, id] as const,
};

export function useAdministrators(enabled = true) {
  return useQuery({
    queryKey: administratorQueryKeys.directory(),
    queryFn: administratorService.getAdministrators,
    enabled,
    staleTime: 30_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

export function useAdministrator(adminAccountId: string, enabled = true) {
  return useQuery({
    queryKey: administratorQueryKeys.detail(adminAccountId),
    queryFn: () => administratorService.getAdministrator(adminAccountId),
    enabled: enabled && Boolean(adminAccountId),
    staleTime: 15_000,
    retry: 1,
  });
}

export function useCreateAdminInvitation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (request: CreateAdminInvitationRequest) =>
      administratorService.createInvitation(request),

    onSuccess: async (invitation) => {
      queryClient.setQueryData(
        invitationQueryKeys.detail(invitation.invitationId),
        invitation,
      );

      await queryClient.invalidateQueries({
        queryKey: administratorQueryKeys.all,
      });
    },
  });
}

export function useResendAdminInvitation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (invitationId: string) =>
      administratorService.resendInvitation(invitationId),

    onSuccess: (invitation) => {
      queryClient.setQueryData(
        invitationQueryKeys.detail(invitation.invitationId),
        invitation,
      );
    },
  });
}

export function useRevokeAdminInvitation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (invitationId: string) =>
      administratorService.revokeInvitation(invitationId),

    onSuccess: (invitation) => {
      queryClient.setQueryData(
        invitationQueryKeys.detail(invitation.invitationId),
        invitation,
      );
    },
  });
}

export function useAdministratorAction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      adminAccountId,
      action,
      request,
    }: {
      adminAccountId: string;
      action: "suspend" | "reinstate" | "deactivate";
      request: AdminAccountActionRequest;
    }) => {
      switch (action) {
        case "suspend":
          return administratorService.suspendAdministrator(
            adminAccountId,
            request,
          );
        case "reinstate":
          return administratorService.reinstateAdministrator(
            adminAccountId,
            request,
          );
        case "deactivate":
          return administratorService.deactivateAdministrator(
            adminAccountId,
            request,
          );
      }
    },

    onSuccess: async (administrator) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: administratorQueryKeys.all,
        }),
        queryClient.setQueryData(
          administratorQueryKeys.detail(administrator.adminAccountId),
          administrator,
        ),
      ]);
    },
  });
}

export function useAdministratorRoleMutation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      adminAccountId,
      operation,
      request,
    }: {
      adminAccountId: string;
      operation: "assign" | "remove";
      request: AdminRoleAssignmentRequest;
    }) =>
      operation === "assign"
        ? administratorService.assignRole(adminAccountId, request)
        : administratorService.removeRole(adminAccountId, request),

    onSuccess: async (administrator) => {
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: administratorQueryKeys.all,
        }),
        queryClient.setQueryData(
          administratorQueryKeys.detail(administrator.adminAccountId),
          administrator,
        ),
      ]);
    },
  });
}
