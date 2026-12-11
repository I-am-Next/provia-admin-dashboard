"use client";

import { useQuery } from "@tanstack/react-query";

import { auditService } from "@/api/services/audit.service";

import type { AuditSearchParams } from "@/api/types/audit.types";

export const auditQueryKeys = {
  all: ["audit"] as const,
  search: (params: AuditSearchParams) =>
    [...auditQueryKeys.all, "search", params] as const,
};

export function useAuditLogs(params: AuditSearchParams, enabled = true) {
  return useQuery({
    queryKey: auditQueryKeys.search(params),
    queryFn: () => auditService.search(params),
    enabled,
    staleTime: 15_000,
    retry: 1,
    refetchOnWindowFocus: false,
    placeholderData: (previousData) => previousData,
  });
}
