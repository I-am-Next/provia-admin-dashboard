import { NextRequest } from "next/server";

import { adminApiRequest } from "@/lib/server/admin-api";

interface RouteContext {
  params: Promise<{
    adminAccountId: string;
  }>;
}

function isValidUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { adminAccountId } = await context.params;

  if (!isValidUuid(adminAccountId)) {
    return Response.json(
      { success: false, message: "Invalid administrator ID." },
      { status: 400 },
    );
  }

  return adminApiRequest({
    method: "GET",
    endpoint: `/api/v1/admin/administrators/${adminAccountId}`,
  });
}
