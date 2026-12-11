"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { userService } from "@/api/services/user.service";

import type {
  UserAccountActionRequest,
  UserDirectoryParams,
} from "@/api/types/user.types";

export const userQueryKeys = {
  all: ["users"] as const,

  directory: (params: UserDirectoryParams) =>
    [...userQueryKeys.all, "directory", params] as const,

  detail: (userId: string) => [...userQueryKeys.all, "detail", userId] as const,
};

export function useUsers(params: UserDirectoryParams, enabled = true) {
  return useQuery({
    queryKey: userQueryKeys.directory(params),
    queryFn: () => userService.getUsers(params),
    enabled,
    staleTime: 30_000,
    retry: 1,
    refetchOnWindowFocus: false,
    placeholderData: (previousData) => previousData,
  });
}

export function useUser(userId: string, enabled = true) {
  return useQuery({
    queryKey: userQueryKeys.detail(userId),
    queryFn: () => userService.getUser(userId),
    enabled: enabled && Boolean(userId),
    staleTime: 15_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}

export function useUserAccountAction() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      userId,
      action,
      request,
    }: {
      userId: string;
      action: "suspend" | "reactivate";
      request: UserAccountActionRequest;
    }) =>
      action === "suspend"
        ? userService.suspendUser(userId, request)
        : userService.reactivateUser(userId, request),

    onSuccess: async (user) => {
      queryClient.setQueryData(userQueryKeys.detail(user.userId), user);

      await queryClient.invalidateQueries({
        queryKey: userQueryKeys.all,
      });
    },
  });
}
