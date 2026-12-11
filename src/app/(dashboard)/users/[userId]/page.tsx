import { UserDetailsPage } from "@/features/users/user-details-page";

interface UserDetailsRouteProps {
  params: Promise<{
    userId: string;
  }>;
}

export default async function UserDetailsRoute({
  params,
}: UserDetailsRouteProps) {
  const { userId } = await params;

  return <UserDetailsPage userId={userId} />;
}
