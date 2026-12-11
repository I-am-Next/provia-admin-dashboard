import { NextRequest } from "next/server";

import { adminApiBinaryRequest } from "@/lib/server/admin-api";

interface RouteContext {
  params: Promise<{ mediaId: string }>;
}

function isValidUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { mediaId } = await context.params;

  if (!isValidUuid(mediaId)) {
    return Response.json(
      { success: false, message: "Invalid media ID." },
      { status: 400 },
    );
  }

  return adminApiBinaryRequest(`/api/v1/media/${mediaId}/content`);
}
