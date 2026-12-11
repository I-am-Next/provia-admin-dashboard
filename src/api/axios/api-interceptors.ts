import {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from "axios";

import { ApiError, type ApiErrorResponse } from "@/api/types/api-error";

function handleRequest(
  config: InternalAxiosRequestConfig,
): InternalAxiosRequestConfig {
  config.headers.set("Accept", "application/json");

  // Administrator authentication headers will be added
  // when the authentication/session implementation is ready.

  return config;
}

function handleResponseError(error: AxiosError<ApiErrorResponse>): never {
  const response = error.response;
  const data = response?.data;

  const apiError = new ApiError({
    message:
      data?.detail ??
      data?.message ??
      data?.title ??
      error.message ??
      "An unexpected API error occurred.",

    status: response?.status ?? data?.status,
    code: data?.code,
    correlationId: data?.correlationId,
    timestamp: data?.timestamp,
    path: data?.path ?? data?.instance,
    validationErrors: data?.errors,
  });

  throw apiError;
}

export function configureAxiosInterceptors(axiosInstance: AxiosInstance): void {
  axiosInstance.interceptors.request.use(handleRequest, (error: unknown) =>
    Promise.reject(error),
  );

  axiosInstance.interceptors.response.use(
    (response) => response,
    (error: unknown) => {
      if (error instanceof AxiosError) {
        return handleResponseError(error as AxiosError<ApiErrorResponse>);
      }

      return Promise.reject(error);
    },
  );
}
