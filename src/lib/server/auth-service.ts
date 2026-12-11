import type {
  AdminSessionResponse,
  AuthApiResponse,
  AuthTokens,
  LoginRequest,
} from "@/api/types/auth.types";

const API_GATEWAY_BASE_URL = process.env.API_GATEWAY_BASE_URL;

const AUTH_ENDPOINTS = {
  login: "/api/v1/auth/login",
  refresh: "/api/v1/auth/refresh",
  logout: "/api/v1/auth/logout",
} as const;

const ADMIN_ENDPOINTS = {
  currentAdministrator: "/api/v1/admin/me",
} as const;

export class AuthServiceError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "AuthServiceError";
  }
}

function getGatewayUrl(endpoint: string): string {
  if (!API_GATEWAY_BASE_URL) {
    throw new AuthServiceError("API Gateway URL is not configured.", 500);
  }

  return `${API_GATEWAY_BASE_URL.replace(/\/+$/, "")}${endpoint}`;
}

function extractErrorMessage(payload: unknown): string {
  if (!payload || typeof payload !== "object") {
    return "The server could not complete the request.";
  }

  const data = payload as Record<string, unknown>;

  if (typeof data.detail === "string") return data.detail;
  if (typeof data.message === "string") return data.message;
  if (typeof data.title === "string") return data.title;
  if (typeof data.error === "string") return data.error;

  if (
    data.error &&
    typeof data.error === "object" &&
    "message" in data.error &&
    typeof data.error.message === "string"
  ) {
    return data.error.message;
  }

  return "The server could not complete the request.";
}

async function authRequest(
  endpoint: string,
  body: unknown,
): Promise<AuthTokens> {
  let response: Response;

  try {
    response = await fetch(getGatewayUrl(endpoint), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });
  } catch {
    throw new AuthServiceError("Unable to connect to the API Gateway.", 503);
  }

  const payload = (await response
    .json()
    .catch(() => null)) as AuthApiResponse<AuthTokens> | null;

  if (
    !response.ok ||
    !payload?.success ||
    !payload.data?.accessToken ||
    !payload.data?.refreshToken
  ) {
    throw new AuthServiceError(
      extractErrorMessage(payload),
      response.status || 502,
    );
  }

  return payload.data;
}

export function loginWithAuthService(
  request: LoginRequest,
): Promise<AuthTokens> {
  return authRequest(AUTH_ENDPOINTS.login, request);
}

export function refreshAuthTokens(refreshToken: string): Promise<AuthTokens> {
  return authRequest(AUTH_ENDPOINTS.refresh, { refreshToken });
}

export async function logoutFromAuthService(
  refreshToken: string,
): Promise<void> {
  let response: Response;

  try {
    response = await fetch(getGatewayUrl(AUTH_ENDPOINTS.logout), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
    });
  } catch {
    throw new AuthServiceError("Unable to connect to the API Gateway.", 503);
  }

  if (!response.ok) {
    const payload = await response.json().catch(() => null);

    throw new AuthServiceError(extractErrorMessage(payload), response.status);
  }
}

export async function getCurrentAdministrator(
  accessToken: string,
): Promise<AdminSessionResponse> {
  let response: Response;

  try {
    response = await fetch(
      getGatewayUrl(ADMIN_ENDPOINTS.currentAdministrator),
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      },
    );
  } catch {
    throw new AuthServiceError("Unable to connect to the API Gateway.", 503);
  }

  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    throw new AuthServiceError(extractErrorMessage(payload), response.status);
  }

  if (
    !payload ||
    typeof payload !== "object" ||
    !("adminAccountId" in payload) ||
    !("authUserId" in payload) ||
    !("email" in payload) ||
    !("authorities" in payload) ||
    typeof payload.adminAccountId !== "string" ||
    typeof payload.authUserId !== "string" ||
    typeof payload.email !== "string" ||
    !Array.isArray(payload.authorities) ||
    !payload.authorities.every((authority) => typeof authority === "string")
  ) {
    throw new AuthServiceError(
      "Admin Service returned an invalid administrator session.",
      502,
    );
  }

  return payload as AdminSessionResponse;
}
