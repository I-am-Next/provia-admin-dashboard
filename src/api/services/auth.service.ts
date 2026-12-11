import { axiosInstance } from "@/api/axios/axios-instance";

import type {
  AuthBffResponse,
  AuthOperationResponse,
  AuthSessionData,
  AuthSessionResponse,
  LoginRequest,
} from "@/api/types/auth.types";

export const authService = {
  async login(
    request: LoginRequest,
  ): Promise<AuthBffResponse<AuthSessionData>> {
    const response = await axiosInstance.post<AuthBffResponse<AuthSessionData>>(
      "/auth/login",
      request,
    );

    return response.data;
  },

  async refresh(): Promise<AuthBffResponse<AuthSessionData>> {
    const response =
      await axiosInstance.post<AuthBffResponse<AuthSessionData>>(
        "/auth/refresh",
      );

    return response.data;
  },

  async logout(): Promise<AuthOperationResponse> {
    const response =
      await axiosInstance.post<AuthOperationResponse>("/auth/logout");

    return response.data;
  },

  async getSession(): Promise<AuthSessionResponse> {
    const response =
      await axiosInstance.get<AuthSessionResponse>("/auth/session");

    return response.data;
  },
};
