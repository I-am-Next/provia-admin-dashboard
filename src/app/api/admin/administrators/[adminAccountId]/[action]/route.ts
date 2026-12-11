import { NextRequest } from "next/server";

import { adminApiRequest } from "@/lib/server/admin-api";

interface RouteContext {
  params: Promise<{
    adminAccountId: string;
    action: string;
  }>;
}

const ALLOWED_ACTIONS = ["suspend", "reinstate", "deactivate"] as const;

type AccountAction = (typeof ALLOWED_ACTIONS)[number];

function isValidUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { adminAccountId, action } = await context.params;

  if (!isValidUuid(adminAccountId)) {
    return Response.json(
      { success: false, message: "Invalid administrator ID." },
      { status: 400 },
    );
  }

  if (!ALLOWED_ACTIONS.includes(action as AccountAction)) {
    return Response.json(
      { success: false, message: "Unsupported administrator action." },
      { status: 404 },
    );
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return Response.json(
      { success: false, message: "A valid JSON request body is required." },
      { status: 400 },
    );
  }

  if (
    !body ||
    typeof body !== "object" ||
    !("reason" in body) ||
    typeof body.reason !== "string" ||
    !body.reason.trim()
  ) {
    return Response.json(
      { success: false, message: "A reason is required." },
      { status: 400 },
    );
  }

  return adminApiRequest({
    method: "PATCH",
    endpoint: `/api/v1/admin/administrators/${adminAccountId}/${action}`,
    body: {
      reason: body.reason.trim(),
    },
  });
}
