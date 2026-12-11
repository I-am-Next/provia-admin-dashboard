import { NextRequest } from "next/server";

import { adminApiRequest } from "@/lib/server/admin-api";

interface RouteContext {
  params: Promise<{
    providerProfileId: string;
    action: string;
  }>;
}

const ALLOWED_ACTIONS = ["suspend", "reactivate"] as const;

type ProviderAction = (typeof ALLOWED_ACTIONS)[number];

function isValidUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export async function PATCH(request: NextRequest, context: RouteContext) {
  const { providerProfileId, action } = await context.params;

  if (!isValidUuid(providerProfileId)) {
    return Response.json(
      { success: false, message: "Invalid provider profile ID." },
      { status: 400 },
    );
  }

  if (!ALLOWED_ACTIONS.includes(action as ProviderAction)) {
    return Response.json(
      { success: false, message: "Unsupported provider action." },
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
    typeof body.reason !== "string"
  ) {
    return Response.json(
      { success: false, message: "A reason is required." },
      { status: 400 },
    );
  }

  const reason = body.reason.trim();

  if (reason.length < 5 || reason.length > 1000) {
    return Response.json(
      {
        success: false,
        message: "The reason must contain between 5 and 1000 characters.",
      },
      { status: 400 },
    );
  }

  return adminApiRequest({
    method: "PATCH",
    endpoint: `/api/v1/admin/providers/${providerProfileId}/${action}`,
    body: { reason },
  });
}
