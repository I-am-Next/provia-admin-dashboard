import { DashboardWelcome } from "@/features/dashboard/components/dashboard-welcome";
import { DashboardContent } from "@/features/dashboard/components/dashboard-content";

export function DashboardPage() {
  return (
    <div className="space-y-8">
      <DashboardWelcome />
      <DashboardContent />
    </div>
  );
}
