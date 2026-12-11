import { NextRequest } from "next/server";

import {
  ADMIN_AUDIT_ACTIONS,
  type AdminAuditOutcome,
} from "@/api/types/audit.types";
import { adminApiRequest } from "@/lib/server/admin-api";

const ALLOWED_PARAMETERS = [
  "actorAdminId",
  "action",
  "outcome",
  "targetType",
  "targetId",
  "correlationId",
  "from",
  "to",
  "page",
  "size",
  "sort",
] as const;

const ALLOWED_OUTCOMES: AdminAuditOutcome[] = ["SUCCESS", "FAILURE"];

function isValidDate(value: string): boolean {
  return !Number.isNaN(Date.parse(value));
}

export async function GET(request: NextRequest) {
  const incomingUrl = new URL(request.url);
  const query = new URLSearchParams();

  for (const key of ALLOWED_PARAMETERS) {
    const value = incomingUrl.searchParams.get(key)?.trim();

    if (!value) continue;

    if (key === "action" && !ADMIN_AUDIT_ACTIONS.includes(value as never)) {
      return Response.json(
        { success: false, message: "Invalid audit action." },
        { status: 400 },
      );
    }

    if (
      key === "outcome" &&
      !ALLOWED_OUTCOMES.includes(value as AdminAuditOutcome)
    ) {
      return Response.json(
        { success: false, message: "Invalid audit outcome." },
        { status: 400 },
      );
    }

    if (key === "from" || key === "to") {
      if (!isValidDate(value)) {
        return Response.json(
          { success: false, message: `Invalid ${key} date.` },
          { status: 400 },
        );
      }
    }

    if (key === "page") {
      const page = Number(value);
      if (!Number.isInteger(page) || page < 0) {
        return Response.json(
          { success: false, message: "Page must be a non-negative integer." },
          { status: 400 },
        );
      }
    }

    if (key === "size") {
      const size = Number(value);
      if (!Number.isInteger(size) || size < 1 || size > 100) {
        return Response.json(
          { success: false, message: "Page size must be between 1 and 100." },
          { status: 400 },
        );
      }
    }

    query.set(key, value);
  }

  const from = query.get("from");
  const to = query.get("to");

  if (from && to && Date.parse(from) > Date.parse(to)) {
    return Response.json(
      {
        success: false,
        message: "The start date cannot be after the end date.",
      },
      { status: 400 },
    );
  }

  const queryString = query.toString();

  return adminApiRequest({
    method: "GET",
    endpoint: `/api/v1/admin/audit/search${queryString ? `?${queryString}` : ""}`,
  });
}
