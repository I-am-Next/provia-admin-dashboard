import { NextRequest } from "next/server";

import { adminApiRequest } from "@/lib/server/admin-api";

export async function POST(request: NextRequest) {
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      {
        success: false,
        message: "A valid JSON request body is required.",
      },
      { status: 400 },
    );
  }

  return adminApiRequest({
    method: "POST",
    endpoint: "/api/v1/admin/invitations",
    body,
  });
}
