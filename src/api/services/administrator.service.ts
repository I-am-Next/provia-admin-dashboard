import { axiosInstance } from "@/api/axios/axios-instance";

import type {
  AdminAccount,
  AdminAccountActionRequest,
  AdminInvitation,
  AdminRoleAssignmentRequest,
  CreateAdminInvitationRequest,
} from "@/api/types/administrator.types";

export const administratorService = {
  async getAdministrators(): Promise<AdminAccount[]> {
    const response = await axiosInstance.get<AdminAccount[]>(
      "/admin/administrators",
    );

    return response.data;
  },

  async getAdministrator(adminAccountId: string): Promise<AdminAccount> {
    const response = await axiosInstance.get<AdminAccount>(
      `/admin/administrators/${adminAccountId}`,
    );

    return response.data;
  },

  async createInvitation(
    request: CreateAdminInvitationRequest,
  ): Promise<AdminInvitation> {
    const response = await axiosInstance.post<AdminInvitation>(
      "/admin/invitations",
      request,
    );

    return response.data;
  },

  async resendInvitation(invitationId: string): Promise<AdminInvitation> {
    const response = await axiosInstance.post<AdminInvitation>(
      `/admin/invitations/${invitationId}/resend`,
    );

    return response.data;
  },

  async revokeInvitation(invitationId: string): Promise<AdminInvitation> {
    const response = await axiosInstance.delete<AdminInvitation>(
      `/admin/invitations/${invitationId}`,
    );

    return response.data;
  },

  async suspendAdministrator(
    adminAccountId: string,
    request: AdminAccountActionRequest,
  ): Promise<AdminAccount> {
    const response = await axiosInstance.patch<AdminAccount>(
      `/admin/administrators/${adminAccountId}/suspend`,
      request,
    );

    return response.data;
  },

  async reinstateAdministrator(
    adminAccountId: string,
    request: AdminAccountActionRequest,
  ): Promise<AdminAccount> {
    const response = await axiosInstance.patch<AdminAccount>(
      `/admin/administrators/${adminAccountId}/reinstate`,
      request,
    );

    return response.data;
  },

  async deactivateAdministrator(
    adminAccountId: string,
    request: AdminAccountActionRequest,
  ): Promise<AdminAccount> {
    const response = await axiosInstance.patch<AdminAccount>(
      `/admin/administrators/${adminAccountId}/deactivate`,
      request,
    );

    return response.data;
  },

  async assignRole(
    adminAccountId: string,
    request: AdminRoleAssignmentRequest,
  ): Promise<AdminAccount> {
    const response = await axiosInstance.put<AdminAccount>(
      `/admin/administrators/${adminAccountId}/roles`,
      request,
    );

    return response.data;
  },

  async removeRole(
    adminAccountId: string,
    request: AdminRoleAssignmentRequest,
  ): Promise<AdminAccount> {
    const response = await axiosInstance.delete<AdminAccount>(
      `/admin/administrators/${adminAccountId}/roles`,
      { data: request },
    );

    return response.data;
  },
};
