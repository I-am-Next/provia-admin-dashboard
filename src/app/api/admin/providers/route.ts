import { NextRequest } from "next/server";

import { adminApiRequest } from "@/lib/server/admin-api";

const ALLOWED_SORT_FIELDS = [
  "createdAt",
  "displayName",
  "email",
  "averageRating",
  "ratingCount",
] as const;

const ALLOWED_PROVIDER_TYPES = ["INDIVIDUAL", "BUSINESS"] as const;

function parseBoolean(value: string | null) {
  if (value === "true") return "true";
  if (value === "false") return "false";
  return null;
}

export async function GET(request: NextRequest) {
  const incoming = request.nextUrl.searchParams;
  const outgoing = new URLSearchParams();

  const q = incoming.get("q")?.trim();
  const category = incoming.get("category")?.trim();
  const providerType = incoming.get("providerType");
  const accountActive = parseBoolean(incoming.get("accountActive"));
  const identityVerified = parseBoolean(incoming.get("identityVerified"));

  const pageValue = Number(incoming.get("page") ?? "0");
  const sizeValue = Number(incoming.get("size") ?? "20");

  const sortBy = incoming.get("sortBy") ?? "createdAt";
  const direction = incoming.get("direction") ?? "desc";

  if (q) {
    if (q.length > 150) {
      return Response.json(
        {
          success: false,
          message: "Search text cannot exceed 150 characters.",
        },
        { status: 400 },
      );
    }

    outgoing.set("q", q);
  }

  if (category) {
    if (category.length > 150) {
      return Response.json(
        { success: false, message: "Category cannot exceed 150 characters." },
        { status: 400 },
      );
    }

    outgoing.set("category", category);
  }

  if (
    providerType &&
    ALLOWED_PROVIDER_TYPES.includes(
      providerType as (typeof ALLOWED_PROVIDER_TYPES)[number],
    )
  ) {
    outgoing.set("providerType", providerType);
  } else if (providerType) {
    return Response.json(
      { success: false, message: "Invalid provider type." },
      { status: 400 },
    );
  }

  if (incoming.has("accountActive")) {
    if (accountActive === null) {
      return Response.json(
        { success: false, message: "Invalid account status filter." },
        { status: 400 },
      );
    }

    outgoing.set("accountActive", accountActive);
  }

  if (incoming.has("identityVerified")) {
    if (identityVerified === null) {
      return Response.json(
        { success: false, message: "Invalid identity verification filter." },
        { status: 400 },
      );
    }

    outgoing.set("identityVerified", identityVerified);
  }

  if (
    !Number.isInteger(pageValue) ||
    pageValue < 0 ||
    !Number.isInteger(sizeValue) ||
    sizeValue < 1 ||
    sizeValue > 100
  ) {
    return Response.json(
      { success: false, message: "Invalid pagination parameters." },
      { status: 400 },
    );
  }

  if (
    !ALLOWED_SORT_FIELDS.includes(
      sortBy as (typeof ALLOWED_SORT_FIELDS)[number],
    )
  ) {
    return Response.json(
      { success: false, message: "Unsupported provider sort field." },
      { status: 400 },
    );
  }

  if (direction !== "asc" && direction !== "desc") {
    return Response.json(
      { success: false, message: "Sort direction must be asc or desc." },
      { status: 400 },
    );
  }

  outgoing.set("page", String(pageValue));
  outgoing.set("size", String(sizeValue));
  outgoing.set("sortBy", sortBy);
  outgoing.set("direction", direction);

  return adminApiRequest({
    method: "GET",
    endpoint: `/api/v1/admin/providers?${outgoing.toString()}`,
  });
}
