import { adminApiRequest } from "@/lib/server/admin-api";

interface RouteContext {
  params: Promise<{
    assessmentId: string;
  }>;
}

function isValidUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export async function GET(_request: Request, context: RouteContext) {
  const { assessmentId } = await context.params;

  if (!isValidUuid(assessmentId)) {
    return Response.json(
      { success: false, message: "Invalid assessment ID." },
      { status: 400 },
    );
  }

  return adminApiRequest({
    method: "GET",
    endpoint: `/api/v1/admin/skill-assessments/${assessmentId}`,
  });
}
