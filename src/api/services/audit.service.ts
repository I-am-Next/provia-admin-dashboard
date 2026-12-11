import { axiosInstance } from "@/api/axios/axios-instance";

import type {
  AdminAuditPage,
  AuditSearchParams,
} from "@/api/types/audit.types";

export const auditService = {
  async search(params: AuditSearchParams): Promise<AdminAuditPage> {
    const response = await axiosInstance.get<AdminAuditPage>(
      "/admin/audit/search",
      {
        params: {
          ...params,
          page: params.page ?? 0,
          size: params.size ?? 20,
          sort: params.sort ?? "occurredAt,desc",
        },
      },
    );

    return response.data;
  },
};
