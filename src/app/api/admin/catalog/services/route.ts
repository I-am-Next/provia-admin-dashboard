import { NextRequest } from "next/server";

import { adminApiRequest } from "@/lib/server/admin-api";

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function GET(request: NextRequest) {
  const categoryId = request.nextUrl.searchParams.get("categoryId");
  const active = request.nextUrl.searchParams.get("active");

  if (categoryId && !UUID_PATTERN.test(categoryId)) {
    return Response.json(
      { success: false, message: "Invalid category ID." },
      { status: 400 },
    );
  }

  if (active !== null && active !== "true" && active !== "false") {
    return Response.json(
      { success: false, message: "Invalid active filter." },
      { status: 400 },
    );
  }

  const params = new URLSearchParams();

  if (categoryId) params.set("categoryId", categoryId);
  if (active !== null) params.set("active", active);

  const query = params.size ? `?${params.toString()}` : "";

  return adminApiRequest({
    method: "GET",
    endpoint: `/api/v1/admin/catalog/services${query}`,
  });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);

  if (
    !body ||
    typeof body.name !== "string" ||
    !body.name.trim() ||
    typeof body.categoryId !== "string" ||
    !UUID_PATTERN.test(body.categoryId)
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
    method: "POST",
    endpoint: "/api/v1/admin/catalog/services",
    body: {
      name: body.name.trim(),
      description:
        typeof body.description === "string" ? body.description.trim() : "",
      categoryId: body.categoryId,
    },
  });
}
