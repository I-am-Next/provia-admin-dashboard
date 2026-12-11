import { axiosInstance } from "@/api/axios/axios-instance";

import type { DashboardOverviewResponse } from "@/api/types/dashboard.types";

interface DashboardOverviewEnvelope {
  success: boolean;
  data: DashboardOverviewResponse;
  message?: string;
}

export const dashboardService = {
  async getOverview(): Promise<DashboardOverviewResponse> {
    const response = await axiosInstance.get<DashboardOverviewEnvelope>(
      "/dashboard/overview",
    );

    if (!response.data.success || !response.data.data) {
      throw new Error(
        response.data.message ?? "Unable to load dashboard overview.",
      );
    }

    return response.data.data;
  },
};
