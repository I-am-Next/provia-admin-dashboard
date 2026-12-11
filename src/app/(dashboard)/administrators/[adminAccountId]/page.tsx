import { AdministratorDetailsPage } from "@/features/administrators/administrator-details-page";

interface PageProps {
  params: Promise<{
    adminAccountId: string;
  }>;
}

export default async function Page({ params }: PageProps) {
  const { adminAccountId } = await params;

  return <AdministratorDetailsPage adminAccountId={adminAccountId} />;
}
