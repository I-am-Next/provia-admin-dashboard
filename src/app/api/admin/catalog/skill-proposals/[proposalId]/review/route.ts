import { NextRequest } from "next/server";

import { adminApiRequest } from "@/lib/server/admin-api";

interface RouteContext {
  params: Promise<{ proposalId: string }>;
}

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

const ALLOWED_DECISIONS = new Set(["APPROVED", "REJECTED", "DUPLICATE"]);

export async function POST(request: NextRequest, context: RouteContext) {
  const { proposalId } = await context.params;

  if (!UUID_PATTERN.test(proposalId)) {
    return Response.json(
      { success: false, message: "Invalid proposal ID." },
      { status: 400 },
    );
  }

  const body = await request.json().catch(() => null);

  if (
    !body ||
    typeof body.status !== "string" ||
    !ALLOWED_DECISIONS.has(body.status)
  ) {
    return Response.json(
      { success: false, message: "A valid proposal decision is required." },
      { status: 400 },
    );
  }

  const canonicalSkillId =
    typeof body.canonicalSkillId === "string" ? body.canonicalSkillId : null;

  if (canonicalSkillId !== null && !UUID_PATTERN.test(canonicalSkillId)) {
    return Response.json(
      { success: false, message: "Invalid canonical skill ID." },
      { status: 400 },
    );
  }

  if (
    (body.status === "APPROVED" || body.status === "DUPLICATE") &&
    !canonicalSkillId
  ) {
    return Response.json(
      {
        success: false,
        message:
          "Select a canonical skill for approval or duplicate decisions.",
      },
      { status: 400 },
    );
  }

  const reviewNote =
    typeof body.reviewNote === "string" ? body.reviewNote.trim() : "";

  if (reviewNote.length > 1000) {
    return Response.json(
      { success: false, message: "Review note cannot exceed 1000 characters." },
      { status: 400 },
    );
  }

  return adminApiRequest({
    method: "POST",
    endpoint: `/api/v1/admin/catalog/skill-proposals/${proposalId}/review`,
    body: {
      status: body.status,
      canonicalSkillId,
      reviewNote,
    },
  });
}
