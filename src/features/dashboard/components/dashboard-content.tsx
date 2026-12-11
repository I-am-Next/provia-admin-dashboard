"use client";

import {
  Activity,
  AlertCircle,
  ClipboardCheck,
  RefreshCw,
  Users,
  BriefcaseBusiness,
} from "lucide-react";

import { DashboardStatCard } from "@/features/dashboard/components/dashboard-stat-card";
import { useDashboardOverview } from "@/features/dashboard/hooks/use-dashboard-overview";

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatLabel(value: string): string {
  return value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

export function DashboardContent() {
  const { data, isPending, isError, error, refetch, isFetching } =
    useDashboardOverview();

  const metrics = data?.metrics;
  const activities = data?.recentAdministrativeActions;

  return (
    <div className="space-y-7">
      {isError && (
        <div className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" />

            <div>
              <p className="text-sm font-semibold text-red-800">
                Dashboard information could not be loaded
              </p>

              <p className="mt-1 text-xs leading-5 text-red-700">
                {error instanceof Error
                  ? error.message
                  : "An unexpected error occurred."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-3 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
            />
            Retry
          </button>
        </div>
      )}

      <section>
        <div className="mb-4">
          <h2 className="text-base font-semibold text-[#263a30]">
            Platform overview
          </h2>

          <p className="mt-1 text-sm text-[#89958d]">
            Key indicators across the Provia platform.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <DashboardStatCard
            title="Total users"
            metric={metrics?.totalUsers}
            description="Registered platform users"
            icon={Users}
            loading={isPending}
          />

          <DashboardStatCard
            title="Active providers"
            metric={metrics?.activeProviders}
            description="Providers with active accounts"
            icon={BriefcaseBusiness}
            loading={isPending}
          />

          <DashboardStatCard
            title="Pending verifications"
            metric={metrics?.pendingVerifications}
            description="Awaiting administrative review"
            icon={ClipboardCheck}
            loading={isPending}
          />

          <DashboardStatCard
            title="Assessments to schedule"
            metric={metrics?.assessmentsAwaitingScheduling}
            description="Skill assessments awaiting scheduling"
            icon={Activity}
            loading={isPending}
          />
        </div>
      </section>

      <section className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <div className="rounded-xl border border-[#e5e9e3] bg-white p-6 xl:col-span-2">
          <div>
            <h2 className="text-base font-semibold text-[#263a30]">
              Platform activity
            </h2>

            <p className="mt-1 text-sm text-[#89958d]">
              Historical activity trends across the platform.
            </p>
          </div>

          <div className="mt-7 flex min-h-[190px] items-center justify-center rounded-lg border border-dashed border-[#e5e9e3] bg-[#fafbf9] px-5">
            <div className="max-w-sm text-center">
              <Activity className="mx-auto h-8 w-8 text-[#9aaba0]" />

              <p className="mt-3 text-sm font-medium text-[#53645a]">
                Analytics not yet connected
              </p>

              <p className="mt-1 text-xs leading-5 text-[#89958d]">
                {data?.platformActivity.message ??
                  "Platform activity analytics are not available yet."}
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[#e5e9e3] bg-white p-6">
          <div>
            <h2 className="text-base font-semibold text-[#263a30]">
              Administrative activity
            </h2>

            <p className="mt-1 text-sm text-[#89958d]">
              Recent recorded administrative actions.
            </p>
          </div>

          <div className="mt-5 space-y-4">
            {activities?.status === "restricted" ? (
              <div className="py-10 text-center">
                <ClipboardCheck className="mx-auto h-8 w-8 text-[#9aaba0]" />

                <p className="mt-3 text-sm font-medium text-[#53645a]">
                  Audit access restricted
                </p>

                <p className="mt-1 text-xs text-[#89958d]">
                  Your administrator permissions do not include audit access.
                </p>
              </div>
            ) : activities?.status === "unavailable" ? (
              <div className="py-10 text-center">
                <AlertCircle className="mx-auto h-8 w-8 text-amber-600" />

                <p className="mt-3 text-sm font-medium text-[#53645a]">
                  Audit records unavailable
                </p>

                <p className="mt-1 text-xs text-[#89958d]">
                  The audit service could not provide recent activity.
                </p>
              </div>
            ) : activities?.items.length ? (
              activities.items.map((item) => (
                <article
                  key={item.id}
                  className="border-b border-[#edf0eb] pb-4 last:border-0 last:pb-0"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#34483c]">
                        {formatLabel(item.action)}
                      </p>

                      <p className="mt-1 truncate text-xs text-[#89958d]">
                        {formatLabel(item.targetType)} · {item.targetId}
                      </p>
                    </div>

                    <span
                      className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${
                        item.outcome === "SUCCESS"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-red-50 text-red-700"
                      }`}
                    >
                      {formatLabel(item.outcome)}
                    </span>
                  </div>

                  <p className="mt-2 text-[11px] text-[#89958d]">
                    {formatDate(item.occurredAt)}
                  </p>
                </article>
              ))
            ) : activities?.status === "available" ? (
              <div className="py-10 text-center">
                <ClipboardCheck className="mx-auto h-8 w-8 text-[#9aaba0]" />

                <p className="mt-3 text-sm font-medium text-[#53645a]">
                  No administrative activity yet
                </p>

                <p className="mt-1 text-xs text-[#89958d]">
                  Recorded administrative actions will appear here.
                </p>
              </div>
            ) : (
              <div className="py-10 text-center">
                <ClipboardCheck className="mx-auto h-8 w-8 text-[#9aaba0]" />

                <p className="mt-3 text-sm font-medium text-[#53645a]">
                  Loading administrative activity
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-[#e5e9e3] bg-white p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e6eee8] text-[#315b4c]">
            <Activity className="h-5 w-5" />
          </div>

          <div>
            <h2 className="text-sm font-semibold text-[#263a30]">
              System health
            </h2>

            <p className="mt-1 text-xs leading-5 text-[#89958d]">
              {data?.systemHealth.message ??
                "Consolidated system health information is not yet available."}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
