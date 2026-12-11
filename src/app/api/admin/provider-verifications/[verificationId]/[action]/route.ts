import { NextRequest } from "next/server";

import { adminApiRequest } from "@/lib/server/admin-api";

const ALLOWED_ACTIONS = new Set([
  "approve",
  "reject",
  "request-resubmission",
  "suspend",
  "reinstate",
]);

interface RouteContext {
  params: Promise<{
    verificationId: string;
    action: string;
  }>;
}

function isValidUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { verificationId, action } = await context.params;

  if (!isValidUuid(verificationId)) {
    return Response.json(
      { success: false, message: "Invalid verification ID." },
      { status: 400 },
    );
  }

  if (!ALLOWED_ACTIONS.has(action)) {
    return Response.json(
      { success: false, message: "Unsupported verification action." },
      { status: 400 },
    );
  }

  const body = await request.json().catch(() => null);
  const reason = typeof body?.reason === "string" ? body.reason.trim() : "";

  if (reason.length < 5 || reason.length > 1000) {
    return Response.json(
      {
        success: false,
        message:
          "The review reason must contain between 5 and 1000 characters.",
      },
      { status: 400 },
    );
  }

  return adminApiRequest({
    method: "POST",
    endpoint: `/api/v1/admin/provider-verifications/${verificationId}/${action}`,
    body: { reason },
  });
}
