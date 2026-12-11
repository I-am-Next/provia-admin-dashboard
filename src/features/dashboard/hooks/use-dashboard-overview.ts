"use client";

import { useQuery } from "@tanstack/react-query";

import { dashboardService } from "@/api/services/dashboard.service";

export const dashboardOverviewQueryKey = ["dashboard", "overview"] as const;

export function useDashboardOverview() {
  return useQuery({
    queryKey: dashboardOverviewQueryKey,
    queryFn: dashboardService.getOverview,
    staleTime: 30_000,
    retry: 1,
    refetchOnWindowFocus: false,
  });
}
