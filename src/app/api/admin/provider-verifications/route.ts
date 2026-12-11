import { adminApiRequest } from "@/lib/server/admin-api";

export async function GET() {
  return adminApiRequest({
    method: "GET",
    endpoint: "/api/v1/admin/provider-verifications/pending",
  });
}
