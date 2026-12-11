import { DashboardShell } from "@/components/layout/dashboard-shell";
import { AdminSessionGate } from "@/features/auth/components/admin-session-gate";

export const instant = false;

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <AdminSessionGate>
      <DashboardShell>{children}</DashboardShell>
    </AdminSessionGate>
  );
}
