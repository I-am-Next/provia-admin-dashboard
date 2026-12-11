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

import type {
  AdminAuditActivity,
  DashboardMetric,
  DashboardOverviewResponse,
} from "@/api/types/dashboard.types";

const GATEWAY_URL = process.env.API_GATEWAY_BASE_URL;

const ENDPOINTS = {
  users: "/api/v1/admin/users?page=0&size=1",
  providers: "/api/v1/admin/providers?accountActive=true&page=0&size=1",
  verifications: "/api/v1/admin/provider-verifications/pending",
  assessments: "/api/v1/admin/skill-assessments?status=PENDING_SCHEDULING",
  audit: "/api/v1/admin/audit/search?page=0&size=5&sort=occurredAt,desc",
} as const;

type JsonObject = Record<string, unknown>;

function metric(
  value: number | null,
  status: DashboardMetric["status"],
): DashboardMetric {
  return { value, status };
}

function isObject(value: unknown): value is JsonObject {
  return typeof value === "object" && value !== null;
}

function getTotalElements(payload: unknown): number | null {
  if (!isObject(payload)) return null;

  const value = payload.totalElements;

  return typeof value === "number" && Number.isFinite(value) ? value : null;
}

function getArrayLength(payload: unknown): number | null {
  return Array.isArray(payload) ? payload.length : null;
}

function getAuditItems(payload: unknown): AdminAuditActivity[] | null {
  if (!isObject(payload) || !Array.isArray(payload.content)) {
    return null;
  }

  const items: AdminAuditActivity[] = [];

  for (const item of payload.content) {
    if (!isObject(item)) continue;

    if (
      typeof item.id !== "string" ||
      typeof item.actorAdminId !== "string" ||
      typeof item.action !== "string" ||
      typeof item.targetType !== "string" ||
      typeof item.targetId !== "string" ||
      typeof item.outcome !== "string" ||
      typeof item.occurredAt !== "string"
    ) {
      continue;
    }

    items.push({
      id: item.id,
      actorAdminId: item.actorAdminId,
      action: item.action,
      targetType: item.targetType,
      targetId: item.targetId,
      outcome: item.outcome,
      reason: typeof item.reason === "string" ? item.reason : null,
      occurredAt: item.occurredAt,
    });
  }

  return items;
}

async function fetchAdminResource(
  endpoint: string,
  accessToken: string,
): Promise<{ ok: boolean; status: number; data: unknown }> {
  if (!GATEWAY_URL) {
    return { ok: false, status: 500, data: null };
  }

  try {
    const response = await fetch(
      `${GATEWAY_URL.replace(/\/+$/, "")}${endpoint}`,
      {
        method: "GET",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        cache: "no-store",
      },
    );

    const data: unknown = await response.json().catch(() => null);

    return {
      ok: response.ok,
      status: response.status,
      data,
    };
  } catch {
    return {
      ok: false,
      status: 503,
      data: null,
    };
  }
}

async function loadMetric(
  endpoint: string,
  accessToken: string,
  extractValue: (payload: unknown) => number | null,
): Promise<DashboardMetric> {
  const result = await fetchAdminResource(endpoint, accessToken);

  if (result.status === 403) {
    return metric(null, "restricted");
  }

  if (!result.ok) {
    return metric(null, "unavailable");
  }

  const value = extractValue(result.data);

  return value === null
    ? metric(null, "unavailable")
    : metric(value, "available");
}

async function loadAuditActivity(
  accessToken: string,
  hasAuditPermission: boolean,
): Promise<DashboardOverviewResponse["recentAdministrativeActions"]> {
  if (!hasAuditPermission) {
    return { status: "restricted", items: [] };
  }

  const result = await fetchAdminResource(ENDPOINTS.audit, accessToken);

  if (result.status === 403) {
    return { status: "restricted", items: [] };
  }

  if (!result.ok) {
    return { status: "unavailable", items: [] };
  }

  const items = getAuditItems(result.data);

  return items === null
    ? { status: "unavailable", items: [] }
    : { status: "available", items };
}

async function resolveAdministratorSession(): Promise<{
  accessToken: string;
  authorities: string[];
} | null> {
  const { accessToken: existingAccessToken, refreshToken } =
    await getAuthCookies();

  if (!existingAccessToken && !refreshToken) {
    return null;
  }

  if (existingAccessToken) {
    try {
      const administrator = await getCurrentAdministrator(existingAccessToken);

      return {
        accessToken: existingAccessToken,
        authorities: administrator.authorities,
      };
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

    const administrator = await getCurrentAdministrator(tokens.accessToken);

    await setAuthCookies(tokens);

    return {
      accessToken: tokens.accessToken,
      authorities: administrator.authorities,
    };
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

export async function GET() {
  try {
    const session = await resolveAdministratorSession();

    if (!session) {
      return NextResponse.json(
        {
          success: false,
          message: "Administrator session is no longer valid.",
        },
        { status: 401 },
      );
    }

    const authorities = new Set(session.authorities);

    const has = (permission: string) => authorities.has(permission);

    const [
      totalUsers,
      activeProviders,
      pendingVerifications,
      assessmentsAwaitingScheduling,
      recentAdministrativeActions,
    ] = await Promise.all([
      has("USER_READ")
        ? loadMetric(ENDPOINTS.users, session.accessToken, getTotalElements)
        : Promise.resolve(metric(null, "restricted")),

      has("PROVIDER_READ")
        ? loadMetric(ENDPOINTS.providers, session.accessToken, getTotalElements)
        : Promise.resolve(metric(null, "restricted")),

      has("PROVIDER_VERIFY")
        ? loadMetric(
            ENDPOINTS.verifications,
            session.accessToken,
            getArrayLength,
          )
        : Promise.resolve(metric(null, "restricted")),

      has("PROVIDER_READ")
        ? loadMetric(ENDPOINTS.assessments, session.accessToken, getArrayLength)
        : Promise.resolve(metric(null, "restricted")),

      loadAuditActivity(session.accessToken, has("AUDIT_READ")),
    ]);

    const overview: DashboardOverviewResponse = {
      metrics: {
        totalUsers,
        activeProviders,
        pendingVerifications,
        assessmentsAwaitingScheduling,
      },

      recentAdministrativeActions,

      platformActivity: {
        available: false,
        message:
          "Historical platform activity requires a dashboard analytics aggregation endpoint.",
      },

      systemHealth: {
        available: false,
        message:
          "Consolidated service health is not yet exposed by the verified Admin Service API.",
      },
    };

    return NextResponse.json(
      { success: true, data: overview },
      {
        headers: {
          "Cache-Control": "private, no-store, max-age=0",
        },
      },
    );
  } catch (error) {
    const status = error instanceof AuthServiceError ? error.status : 503;

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to load dashboard overview.",
      },
      {
        status,
        headers: {
          "Cache-Control": "private, no-store, max-age=0",
        },
      },
    );
  }
}
