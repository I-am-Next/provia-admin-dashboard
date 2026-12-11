import { NextRequest } from "next/server";

import { adminApiRequest } from "@/lib/server/admin-api";

interface RouteContext {
  params: Promise<{ serviceItemId: string }>;
}

function validUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export async function GET(_request: Request, context: RouteContext) {
  const { serviceItemId } = await context.params;

  if (!validUuid(serviceItemId)) {
    return Response.json(
      { success: false, message: "Invalid service item ID." },
      { status: 400 },
    );
  }

  return adminApiRequest({
    method: "GET",
    endpoint: `/api/v1/admin/catalog/services/${serviceItemId}/qualification`,
  });
}

export async function PUT(request: NextRequest, context: RouteContext) {
  const { serviceItemId } = await context.params;

  if (!validUuid(serviceItemId)) {
    return Response.json(
      { success: false, message: "Invalid service item ID." },
      { status: 400 },
    );
  }

  const body = await request.json().catch(() => null);

  if (
    !body ||
    !Array.isArray(body.skillIds) ||
    body.skillIds.length === 0 ||
    !body.skillIds.every(
      (id: unknown) => typeof id === "string" && validUuid(id),
    ) ||
    typeof body.qualificationRule !== "string"
  ) {
    return Response.json(
      {
        success: false,
        message:
          "At least one valid skill and a qualification rule are required.",
      },
      { status: 400 },
    );
  }

  return adminApiRequest({
    method: "PUT",
    endpoint: `/api/v1/admin/catalog/services/${serviceItemId}/qualification`,
    body: {
      skillIds: body.skillIds,
      qualificationRule: body.qualificationRule.trim(),
    },
  });
}
