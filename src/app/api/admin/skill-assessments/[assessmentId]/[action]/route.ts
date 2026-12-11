import { NextRequest } from "next/server";

import { adminApiRequest } from "@/lib/server/admin-api";

const ALLOWED_ACTIONS = new Set([
  "schedule",
  "start",
  "verify",
  "reject",
  "require-reassessment",
]);

interface RouteContext {
  params: Promise<{
    assessmentId: string;
    action: string;
  }>;
}

function isValidUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

function isValidUuidArray(value: unknown): value is string[] {
  return (
    Array.isArray(value) &&
    value.every((item) => typeof item === "string" && isValidUuid(item))
  );
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { assessmentId, action } = await context.params;

  if (!isValidUuid(assessmentId)) {
    return Response.json(
      { success: false, message: "Invalid assessment ID." },
      { status: 400 },
    );
  }

  if (!ALLOWED_ACTIONS.has(action)) {
    return Response.json(
      { success: false, message: "Unsupported assessment action." },
      { status: 400 },
    );
  }

  if (action === "start") {
    return adminApiRequest({
      method: "POST",
      endpoint: `/api/v1/admin/skill-assessments/${assessmentId}/start`,
    });
  }

  const body = await request.json().catch(() => null);

  if (!body || typeof body !== "object") {
    return Response.json(
      { success: false, message: "A valid request body is required." },
      { status: 400 },
    );
  }

  if (action === "schedule") {
    const scheduledAt =
      typeof body.scheduledAt === "string" ? body.scheduledAt : "";

    const scheduledDate = new Date(scheduledAt);

    if (
      !scheduledAt ||
      Number.isNaN(scheduledDate.getTime()) ||
      scheduledDate.getTime() <= Date.now()
    ) {
      return Response.json(
        {
          success: false,
          message: "Choose a valid future assessment date and time.",
        },
        { status: 400 },
      );
    }

    return adminApiRequest({
      method: "POST",
      endpoint: `/api/v1/admin/skill-assessments/${assessmentId}/schedule`,
      body: { scheduledAt: scheduledDate.toISOString() },
    });
  }

  const assessmentNotes =
    typeof body.assessmentNotes === "string" ? body.assessmentNotes.trim() : "";

  if (!assessmentNotes || assessmentNotes.length > 4000) {
    return Response.json(
      {
        success: false,
        message:
          "Assessment notes are required and must not exceed 4000 characters.",
      },
      { status: 400 },
    );
  }

  const evidenceMediaIds =
    body.evidenceMediaIds === undefined ? [] : body.evidenceMediaIds;

  if (!isValidUuidArray(evidenceMediaIds)) {
    return Response.json(
      { success: false, message: "Evidence media IDs must be valid UUIDs." },
      { status: 400 },
    );
  }

  const reassessmentDueDate =
    typeof body.reassessmentDueDate === "string" &&
    body.reassessmentDueDate.trim()
      ? body.reassessmentDueDate.trim()
      : null;

  if (
    reassessmentDueDate &&
    Number.isNaN(Date.parse(`${reassessmentDueDate}T00:00:00`))
  ) {
    return Response.json(
      { success: false, message: "Invalid reassessment due date." },
      { status: 400 },
    );
  }

  return adminApiRequest({
    method: "POST",
    endpoint: `/api/v1/admin/skill-assessments/${assessmentId}/${action}`,
    body: {
      assessmentNotes,
      evidenceMediaIds,
      reassessmentDueDate,
    },
  });
}
