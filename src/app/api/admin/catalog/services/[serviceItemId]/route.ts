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
    typeof body.name !== "string" ||
    !body.name.trim() ||
    typeof body.categoryId !== "string" ||
    !validUuid(body.categoryId)
  ) {
    return Response.json(
      {
        success: false,
        message: "A service name and valid category are required.",
      },
      { status: 400 },
    );
  }

  return adminApiRequest({
    method: "PUT",
    endpoint: `/api/v1/admin/catalog/services/${serviceItemId}`,
    body: {
      name: body.name.trim(),
      description:
        typeof body.description === "string" ? body.description.trim() : "",
      categoryId: body.categoryId,
    },
  });
}

export async function DELETE(_request: Request, context: RouteContext) {
  const { serviceItemId } = await context.params;

  if (!validUuid(serviceItemId)) {
    return Response.json(
      { success: false, message: "Invalid service item ID." },
      { status: 400 },
    );
  }

  return adminApiRequest({
    method: "DELETE",
    endpoint: `/api/v1/admin/catalog/services/${serviceItemId}`,
  });
}
