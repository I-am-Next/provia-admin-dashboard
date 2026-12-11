import { NextRequest } from "next/server";

import { adminApiRequest } from "@/lib/server/admin-api";

interface RouteContext {
  params: Promise<{
    adminAccountId: string;
  }>;
}

function isValidUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

async function readRoleRequest(request: NextRequest) {
  try {
    const body: unknown = await request.json();

    if (
      !body ||
      typeof body !== "object" ||
      !("role" in body) ||
      typeof body.role !== "string" ||
      !("reason" in body) ||
      typeof body.reason !== "string" ||
      !body.reason.trim()
    ) {
      return null;
    }

    return {
      role: body.role,
      reason: body.reason.trim(),
    };
  } catch {
    return null;
  }
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const { adminAccountId } = await context.params;

  if (!isValidUuid(adminAccountId)) {
    return Response.json(
      { success: false, message: "Invalid administrator ID." },
      { status: 400 },
    );
  }

  const body = await readRoleRequest(request);

  if (!body) {
    return Response.json(
      { success: false, message: "A valid role and reason are required." },
      { status: 400 },
    );
  }

  return adminApiRequest({
    method: "PUT",
    endpoint: `/api/v1/admin/administrators/${adminAccountId}/roles`,
    body,
  });
}

export async function DELETE(request: NextRequest, context: RouteContext) {
  const { adminAccountId } = await context.params;

  if (!isValidUuid(adminAccountId)) {
    return Response.json(
      { success: false, message: "Invalid administrator ID." },
      { status: 400 },
    );
  }

  const body = await readRoleRequest(request);

  if (!body) {
    return Response.json(
      { success: false, message: "A valid role and reason are required." },
      { status: 400 },
    );
  }

  return adminApiRequest({
    method: "DELETE",
    endpoint: `/api/v1/admin/administrators/${adminAccountId}/roles`,
    body,
  });
}
