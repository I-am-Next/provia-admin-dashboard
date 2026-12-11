import { NextRequest } from "next/server";

import { adminApiRequest } from "@/lib/server/admin-api";

export async function GET(request: NextRequest) {
  const active = request.nextUrl.searchParams.get("active");

  if (active !== null && active !== "true" && active !== "false") {
    return Response.json(
      { success: false, message: "Invalid active filter." },
      { status: 400 },
    );
  }

  const query = active === null ? "" : `?active=${active}`;

  return adminApiRequest({
    method: "GET",
    endpoint: `/api/v1/admin/catalog/categories${query}`,
  });
}

export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);

  if (!body || typeof body.name !== "string" || !body.name.trim()) {
    return Response.json(
      { success: false, message: "A category name is required." },
      { status: 400 },
    );
  }

  return adminApiRequest({
    method: "POST",
    endpoint: "/api/v1/admin/catalog/categories",
    body: {
      name: body.name.trim(),
      description:
        typeof body.description === "string" ? body.description.trim() : "",
    },
  });
}
