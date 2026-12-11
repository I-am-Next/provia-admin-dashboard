"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";

import { authService } from "@/api/services/auth.service";
import type { LoginRequest } from "@/api/types/auth.types";

export function useLogin() {
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: (credentials: LoginRequest) => authService.login(credentials),

    onSuccess: () => {
      router.replace("/");
      router.refresh();
    },
  });

  return {
    login: mutation.mutateAsync,
    isLoading: mutation.isPending,
    error: mutation.error,
    reset: mutation.reset,
  };
}
