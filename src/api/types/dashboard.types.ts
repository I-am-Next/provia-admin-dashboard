export type DashboardMetricStatus = "available" | "restricted" | "unavailable";

export interface DashboardMetric {
  value: number | null;
  status: DashboardMetricStatus;
}

export interface AdminAuditActivity {
  id: string;
  actorAdminId: string;
  action: string;
  targetType: string;
  targetId: string;
  outcome: string;
  reason: string | null;
  occurredAt: string;
}

export interface DashboardOverviewResponse {
  metrics: {
    totalUsers: DashboardMetric;
    activeProviders: DashboardMetric;
    pendingVerifications: DashboardMetric;
    assessmentsAwaitingScheduling: DashboardMetric;
  };

  recentAdministrativeActions: {
    status: DashboardMetricStatus;
    items: AdminAuditActivity[];
  };

  platformActivity: {
    available: false;
    message: string;
  };

  systemHealth: {
    available: false;
    message: string;
  };
}
