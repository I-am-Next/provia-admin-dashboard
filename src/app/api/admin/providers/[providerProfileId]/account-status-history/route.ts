import { NextRequest } from "next/server";

import { adminApiRequest } from "@/lib/server/admin-api";

interface RouteContext {
  params: Promise<{ providerProfileId: string }>;
}

function isValidUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { providerProfileId } = await context.params;

  if (!isValidUuid(providerProfileId)) {
    return Response.json(
      { success: false, message: "Invalid provider profile ID." },
      { status: 400 },
    );
  }

  return adminApiRequest({
    method: "GET",
    endpoint: `/api/v1/admin/providers/${providerProfileId}/account-status-history`,
  });
}
