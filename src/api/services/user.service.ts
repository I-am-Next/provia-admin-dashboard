import { axiosInstance } from "@/api/axios/axios-instance";

import type {
  PlatformUser,
  PlatformUserPage,
  UserAccountActionRequest,
  UserDirectoryParams,
} from "@/api/types/user.types";

export const userService = {
  async getUsers(params: UserDirectoryParams): Promise<PlatformUserPage> {
    const response = await axiosInstance.get<PlatformUserPage>("/admin/users", {
      params,
    });

    return response.data;
  },

  async getUser(userId: string): Promise<PlatformUser> {
    const response = await axiosInstance.get<PlatformUser>(
      `/admin/users/${userId}`,
    );

    return response.data;
  },

  async suspendUser(
    userId: string,
    request: UserAccountActionRequest,
  ): Promise<PlatformUser> {
    const response = await axiosInstance.patch<PlatformUser>(
      `/admin/users/${userId}/suspend`,
      request,
    );

    return response.data;
  },

  async reactivateUser(
    userId: string,
    request: UserAccountActionRequest,
  ): Promise<PlatformUser> {
    const response = await axiosInstance.patch<PlatformUser>(
      `/admin/users/${userId}/reactivate`,
      request,
    );

    return response.data;
  },
};
