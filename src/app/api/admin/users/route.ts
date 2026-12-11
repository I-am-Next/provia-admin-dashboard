import { NextRequest } from "next/server";

import { adminApiRequest } from "@/lib/server/admin-api";

const ALLOWED_QUERY_PARAMETERS = [
  "search",
  "role",
  "enabled",
  "emailVerified",
  "page",
  "size",
] as const;

export async function GET(request: NextRequest) {
  const incomingUrl = new URL(request.url);
  const query = new URLSearchParams();

  for (const key of ALLOWED_QUERY_PARAMETERS) {
    const value = incomingUrl.searchParams.get(key);

    if (value !== null && value.trim() !== "") {
      query.set(key, value.trim());
    }
  }

  const queryString = query.toString();

  return adminApiRequest({
    method: "GET",
    endpoint: `/api/v1/admin/users${queryString ? `?${queryString}` : ""}`,
  });
}
