import { ProviderDetailsPage } from "@/features/providers/provider-details-page";

export const instant = false;

interface ProviderDetailsRouteProps {
  params: Promise<{
    providerProfileId: string;
  }>;
}

export default async function ProviderDetailsRoute({
  params,
}: ProviderDetailsRouteProps) {
  const { providerProfileId } = await params;

  return <ProviderDetailsPage providerProfileId={providerProfileId} />;
}
