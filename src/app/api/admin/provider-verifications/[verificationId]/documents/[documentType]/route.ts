import { NextRequest } from "next/server";

import { adminApiBinaryRequest } from "@/lib/server/admin-api";

interface RouteContext {
  params: Promise<{
    verificationId: string;
    documentType: string;
  }>;
}

const DOCUMENT_TYPES = ["IDENTITY", "PROOF_OF_ADDRESS"] as const;

type DocumentType = (typeof DOCUMENT_TYPES)[number];

function isValidUuid(value: string) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export async function GET(_request: NextRequest, context: RouteContext) {
  const { verificationId, documentType } = await context.params;

  if (!isValidUuid(verificationId)) {
    return Response.json(
      { success: false, message: "Invalid verification ID." },
      { status: 400 },
    );
  }

  if (!DOCUMENT_TYPES.includes(documentType as DocumentType)) {
    return Response.json(
      { success: false, message: "Unsupported verification document type." },
      { status: 400 },
    );
  }

  return adminApiBinaryRequest(
    `/api/v1/admin/provider-verifications/${verificationId}/documents/${documentType}`,
  );
}
