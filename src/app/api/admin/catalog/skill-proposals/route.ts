import { NextRequest } from "next/server";

import { adminApiRequest } from "@/lib/server/admin-api";

const ALLOWED_STATUSES = new Set([
  "PENDING_REVIEW",
  "APPROVED",
  "REJECTED",
  "DUPLICATE",
]);

export async function GET(request: NextRequest) {
  const status = request.nextUrl.searchParams.get("status")?.trim();

  if (status && !ALLOWED_STATUSES.has(status)) {
    return Response.json(
      { success: false, message: "Unsupported proposal status." },
      { status: 400 },
    );
  }

  const query = status ? `?status=${encodeURIComponent(status)}` : "";

  return adminApiRequest({
    method: "GET",
    endpoint: `/api/v1/admin/catalog/skill-proposals${query}`,
  });
}
