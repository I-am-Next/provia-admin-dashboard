import { NextRequest } from "next/server";

import { adminApiRequest } from "@/lib/server/admin-api";

interface RouteContext {
  params: Promise<{ categoryId: string }>;
}

function validUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { categoryId } = await context.params;

  if (!validUuid(categoryId)) {
    return Response.json(
      { success: false, message: "Invalid category ID." },
      { status: 400 },
    );
  }

  const body = await request.json().catch(() => null);

  if (!body || typeof body.name !== "string" || !body.name.trim()) {
    return Response.json(
      { success: false, message: "A skill name is required." },
      { status: 400 },
    );
  }

  return adminApiRequest({
    method: "POST",
    endpoint: `/api/v1/admin/catalog/categories/${categoryId}/skills`,
    body: {
      categoryId,
      name: body.name.trim(),
      description:
        typeof body.description === "string" ? body.description.trim() : "",
    },
  });
}
