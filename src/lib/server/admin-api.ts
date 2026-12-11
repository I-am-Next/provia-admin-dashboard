import { NextResponse } from "next/server";

import {
  clearAuthCookies,
  getAuthCookies,
  setAuthCookies,
} from "@/lib/server/auth-cookies";

import {
  AuthServiceError,
  getCurrentAdministrator,
  refreshAuthTokens,
} from "@/lib/server/auth-service";

type AdminApiMethod = "GET" | "POST" | "PATCH" | "PUT" | "DELETE";

interface AdminApiRequestOptions {
  method: AdminApiMethod;
  endpoint: string;
  body?: unknown;
}

interface ResolvedSession {
  accessToken: string;
}

interface GatewayResult {
  status: number;
  payload: unknown;
}

const GATEWAY_URL = process.env.API_GATEWAY_BASE_URL;

function jsonResponse(payload: unknown, status: number) {
  return NextResponse.json(payload, {
    status,
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
    },
  });
}

async function resolveAdministratorSession(): Promise<ResolvedSession | null> {
  const { accessToken, refreshToken } = await getAuthCookies();

  if (!accessToken && !refreshToken) {
    return null;
  }

  if (accessToken) {
    try {
      await getCurrentAdministrator(accessToken);
      return { accessToken };
    } catch (error) {
      if (!(error instanceof AuthServiceError)) {
        throw error;
      }

      if (error.status === 403) {
        await clearAuthCookies();
        return null;
      }

      if (error.status !== 401) {
        throw error;
      }
    }
  }

  if (!refreshToken) {
    await clearAuthCookies();
    return null;
  }

  try {
    const tokens = await refreshAuthTokens(refreshToken);

    await getCurrentAdministrator(tokens.accessToken);
    await setAuthCookies(tokens);

    return { accessToken: tokens.accessToken };
  } catch (error) {
    if (
      error instanceof AuthServiceError &&
      [400, 401, 403].includes(error.status)
    ) {
      await clearAuthCookies();
      return null;
    }

    throw error;
  }
}

async function callGateway(
  endpoint: string,
  accessToken: string,
  method: AdminApiMethod,
  body?: unknown,
): Promise<GatewayResult> {
  if (!GATEWAY_URL) {
    return {
      status: 500,
      payload: {
        success: false,
        message: "API Gateway URL is not configured.",
      },
    };
  }

  try {
    const response = await fetch(
      `${GATEWAY_URL.replace(/\/+$/, "")}${endpoint}`,
      {
        method,
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${accessToken}`,
          ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
        cache: "no-store",
      },
    );

    const payload = await response.json().catch(() => null);

    return {
      status: response.status,
      payload,
    };
  } catch {
    return {
      status: 503,
      payload: {
        success: false,
        message: "Unable to connect to the API Gateway.",
      },
    };
  }
}

export async function adminApiRequest({
  method,
  endpoint,
  body,
}: AdminApiRequestOptions): Promise<NextResponse> {
  try {
    const session = await resolveAdministratorSession();

    if (!session) {
      return jsonResponse(
        {
          success: false,
          message: "Your administrator session is no longer valid.",
        },
        401,
      );
    }

    const result = await callGateway(
      endpoint,
      session.accessToken,
      method,
      body,
    );

    return jsonResponse(result.payload, result.status);
  } catch (error) {
    const status = error instanceof AuthServiceError ? error.status : 503;

    return jsonResponse(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to complete the administrator request.",
      },
      status,
    );
  }
}

export async function adminApiBinaryRequest(
  endpoint: string,
): Promise<NextResponse> {
  try {
    const session = await resolveAdministratorSession();

    if (!session) {
      return jsonResponse(
        {
          success: false,
          message: "Your administrator session is no longer valid.",
        },
        401,
      );
    }

    if (!GATEWAY_URL) {
      return jsonResponse(
        {
          success: false,
          message: "API Gateway URL is not configured.",
        },
        500,
      );
    }

    const response = await fetch(
      `${GATEWAY_URL.replace(/\/+$/, "")}${endpoint}`,
      {
        method: "GET",
        headers: {
          Accept: "application/pdf,image/*",
          Authorization: `Bearer ${session.accessToken}`,
        },
        cache: "no-store",
      },
    );

    if (!response.ok) {
      const payload = await response.json().catch(() => ({
        success: false,
        message: "Unable to retrieve the requested media.",
      }));

      return jsonResponse(payload, response.status);
    }

    const contentType =
      response.headers.get("content-type") ?? "application/octet-stream";

    const contentDisposition = response.headers.get("content-disposition");

    const headers = new Headers({
      "Content-Type": contentType,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    });

    const contentLength = response.headers.get("content-length");

    if (contentLength) {
      headers.set("Content-Length", contentLength);
    }

    if (contentDisposition) {
      headers.set("Content-Disposition", contentDisposition);
    }

    return new NextResponse(await response.arrayBuffer(), {
      status: response.status,
      headers,
    });
  } catch (error) {
    const status = error instanceof AuthServiceError ? error.status : 503;

    return jsonResponse(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to retrieve the requested media.",
      },
      status,
    );
  }
}
