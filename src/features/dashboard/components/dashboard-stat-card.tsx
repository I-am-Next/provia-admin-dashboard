import type { LucideIcon } from "lucide-react";

import type { DashboardMetric } from "@/api/types/dashboard.types";

interface DashboardStatCardProps {
  title: string;
  metric?: DashboardMetric;
  description: string;
  icon: LucideIcon;
  loading?: boolean;
}

export function DashboardStatCard({
  title,
  metric,
  description,
  icon: Icon,
  loading = false,
}: DashboardStatCardProps) {
  let displayValue = "—";

  if (loading) {
    displayValue = "Loading";
  } else if (metric?.status === "available") {
    displayValue = metric.value?.toLocaleString("en-NG") ?? "—";
  } else if (metric?.status === "restricted") {
    displayValue = "Restricted";
  } else if (metric?.status === "unavailable") {
    displayValue = "Unavailable";
  }

  return (
    <article className="rounded-xl border border-[#e5e9e3] bg-white p-5 shadow-[0_2px_8px_rgba(28,45,38,0.025)] transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#77847c]">{title}</p>

          {loading ? (
            <div className="mt-5 h-8 w-24 animate-pulse rounded-md bg-[#edf1ec]" />
          ) : (
            <p
              className={`mt-4 font-semibold tracking-tight text-[#1c2d26] ${
                displayValue.length > 10 ? "text-sm" : "text-[30px]"
              }`}
            >
              {displayValue}
            </p>
          )}
        </div>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#e6eee8] text-[#315b4c]">
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <p className="mt-3 text-xs text-[#89958d]">{description}</p>
    </article>
  );
}
