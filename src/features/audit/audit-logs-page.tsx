"use client";

import { useMemo, useState } from "react";
import {
  Activity,
  AlertCircle,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  CircleX,
  Clock3,
  Filter,
  LoaderCircle,
  RefreshCw,
  Search,
  ShieldAlert,
  X,
} from "lucide-react";

import {
  ADMIN_AUDIT_ACTIONS,
  type AdminAuditAction,
  type AdminAuditLog,
  type AdminAuditOutcome,
  type AuditSearchParams,
} from "@/api/types/audit.types";
import { useAuditLogs } from "@/features/audit/hooks/use-audit-logs";
import { useAdminSession } from "@/features/auth/providers/admin-session-provider";
import { ADMIN_PERMISSIONS } from "@/lib/authorization/admin-permissions";

const PAGE_SIZE = 20;

interface FilterValues {
  actorAdminId: string;
  action: string;
  outcome: string;
  targetType: string;
  targetId: string;
  correlationId: string;
  from: string;
  to: string;
}

const INITIAL_FILTERS: FilterValues = {
  actorAdminId: "",
  action: "",
  outcome: "",
  targetType: "",
  targetId: "",
  correlationId: "",
  from: "",
  to: "",
};

function toIsoDate(value: string): string | undefined {
  if (!value) return undefined;

  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date.toISOString();
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Unknown date";

  return new Intl.DateTimeFormat("en-NG", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatAction(action: string): string {
  return action
    .toLowerCase()
    .split("_")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

function shortenId(value: string | null, length = 14): string {
  if (!value) return "—";
  return value.length > length ? `${value.slice(0, length)}…` : value;
}

function FilterField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-semibold text-[#53665b]">{label}</span>
      {children}
    </label>
  );
}

const inputClassName =
  "h-10 w-full rounded-lg border border-[#dfe6df] bg-white px-3 text-sm text-[#19352a] outline-none transition placeholder:text-[#9aa89f] focus:border-[#668e78] focus:ring-2 focus:ring-[#668e78]/10";

function AuditDetails({ item }: { item: AdminAuditLog }) {
  return (
    <div className="grid gap-4 border-t border-[#e9eee8] bg-[#f8faf7] px-5 py-5 sm:grid-cols-2 xl:grid-cols-3">
      <Detail label="Audit record ID" value={item.id} mono />
      <Detail label="Administrator ID" value={item.actorAdminId} mono />
      <Detail label="Target type" value={item.targetType} />
      <Detail label="Target ID" value={item.targetId} mono />
      <Detail label="IP address" value={item.ipAddress} mono />
      <Detail label="Correlation ID" value={item.correlationId} mono />
      <Detail label="Occurred at" value={formatDate(item.occurredAt)} />

      <div className="sm:col-span-2 xl:col-span-3">
        <Detail label="Reason" value={item.reason} />
      </div>

      <div className="sm:col-span-2 xl:col-span-3">
        <Detail label="User agent" value={item.userAgent} />
      </div>
    </div>
  );
}

function Detail({
  label,
  value,
  mono = false,
}: {
  label: string;
  value: string | null;
  mono?: boolean;
}) {
  return (
    <div className="min-w-0 space-y-1">
      <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#89978e]">
        {label}
      </p>
      <p
        className={`break-all text-sm text-[#294438] ${
          mono ? "font-mono text-xs" : ""
        }`}
      >
        {value || "Not recorded"}
      </p>
    </div>
  );
}

function OutcomeLabel({ outcome }: { outcome: AdminAuditOutcome }) {
  const success = outcome === "SUCCESS";

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        success ? "bg-[#e9f7ef] text-[#26764e]" : "bg-[#fff0ef] text-[#b44343]"
      }`}
    >
      {success ? (
        <CircleCheck className="h-3.5 w-3.5" />
      ) : (
        <CircleX className="h-3.5 w-3.5" />
      )}
      {success ? "Success" : "Failure"}
    </span>
  );
}

export function AuditLogsPage() {
  const { hasPermission } = useAdminSession();
  const canReadAudit = hasPermission(ADMIN_PERMISSIONS.AUDIT_READ);

  const [filters, setFilters] = useState<FilterValues>(INITIAL_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState<AuditSearchParams>({});
  const [page, setPage] = useState(0);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const queryParams = useMemo<AuditSearchParams>(
    () => ({
      ...appliedFilters,
      page,
      size: PAGE_SIZE,
      sort: "occurredAt,desc",
    }),
    [appliedFilters, page],
  );

  const auditQuery = useAuditLogs(queryParams, canReadAudit);
  const result = auditQuery.data;

  function updateFilter<K extends keyof FilterValues>(
    key: K,
    value: FilterValues[K],
  ) {
    setFilters((current) => ({ ...current, [key]: value }));
  }

  function applyFilters(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const from = toIsoDate(filters.from);
    const to = toIsoDate(filters.to);

    if (from && to && Date.parse(from) > Date.parse(to)) {
      return;
    }

    setPage(0);
    setExpandedId(null);

    setAppliedFilters({
      actorAdminId: filters.actorAdminId.trim() || undefined,
      action: (filters.action || undefined) as AdminAuditAction | undefined,
      outcome: (filters.outcome || undefined) as AdminAuditOutcome | undefined,
      targetType: filters.targetType.trim() || undefined,
      targetId: filters.targetId.trim() || undefined,
      correlationId: filters.correlationId.trim() || undefined,
      from,
      to,
    });
  }

  function clearFilters() {
    setFilters(INITIAL_FILTERS);
    setAppliedFilters({});
    setPage(0);
    setExpandedId(null);
  }

  if (!canReadAudit) {
    return (
      <div className="rounded-2xl border border-[#e5eae4] bg-white p-8 text-center">
        <ShieldAlert className="mx-auto h-9 w-9 text-[#9a7660]" />
        <h2 className="mt-3 text-lg font-semibold text-[#18372b]">
          Access restricted
        </h2>
        <p className="mt-1 text-sm text-[#7b8980]">
          Your administrator account does not have permission to view audit
          records.
        </p>
      </div>
    );
  }

  const invalidDateRange =
    Boolean(filters.from && filters.to) &&
    new Date(filters.from).getTime() > new Date(filters.to).getTime();

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#80958a]">
            <Activity className="h-3.5 w-3.5" />
            Governance and security
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-[#18372b]">
            Audit logs
          </h1>

          <p className="mt-1 max-w-2xl text-sm text-[#819087]">
            Review administrative activity, trace decisions and investigate
            successful or failed operations across Provia.
          </p>
        </div>

        <button
          type="button"
          onClick={() => auditQuery.refetch()}
          disabled={auditQuery.isFetching}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#dfe7df] bg-white px-4 text-sm font-medium text-[#456354] transition hover:bg-[#f5f8f4] disabled:opacity-60"
        >
          <RefreshCw
            className={`h-4 w-4 ${auditQuery.isFetching ? "animate-spin" : ""}`}
          />
          Refresh logs
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#e5eae4] bg-white p-4">
          <p className="text-xs text-[#849188]">Records on this page</p>
          <p className="mt-2 text-2xl font-semibold text-[#19392c]">
            {result?.numberOfElements ?? "—"}
          </p>
        </div>

        <div className="rounded-xl border border-[#e5eae4] bg-white p-4">
          <p className="text-xs text-[#849188]">Total matching records</p>
          <p className="mt-2 text-2xl font-semibold text-[#19392c]">
            {result?.totalElements?.toLocaleString("en-NG") ?? "—"}
          </p>
        </div>

        <div className="rounded-xl border border-[#e5eae4] bg-white p-4">
          <p className="text-xs text-[#849188]">Current page</p>
          <p className="mt-2 text-2xl font-semibold text-[#19392c]">
            {result
              ? `${result.number + 1} / ${Math.max(result.totalPages, 1)}`
              : "—"}
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#e5eae4] bg-white">
        <div className="flex items-center gap-2 border-b border-[#edf0eb] px-5 py-4">
          <Filter className="h-4 w-4 text-[#63816e]" />
          <h2 className="text-sm font-semibold text-[#294438]">
            Search and filter
          </h2>
        </div>

        <form onSubmit={applyFilters} className="space-y-4 p-5">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            <FilterField label="Administrator ID">
              <input
                className={inputClassName}
                value={filters.actorAdminId}
                onChange={(event) =>
                  updateFilter("actorAdminId", event.target.value)
                }
                placeholder="Administrator UUID"
              />
            </FilterField>

            <FilterField label="Action">
              <select
                className={inputClassName}
                value={filters.action}
                onChange={(event) => updateFilter("action", event.target.value)}
              >
                <option value="">All actions</option>
                {ADMIN_AUDIT_ACTIONS.map((action) => (
                  <option key={action} value={action}>
                    {formatAction(action)}
                  </option>
                ))}
              </select>
            </FilterField>

            <FilterField label="Outcome">
              <select
                className={inputClassName}
                value={filters.outcome}
                onChange={(event) =>
                  updateFilter("outcome", event.target.value)
                }
              >
                <option value="">All outcomes</option>
                <option value="SUCCESS">Success</option>
                <option value="FAILURE">Failure</option>
              </select>
            </FilterField>

            <FilterField label="Target type">
              <input
                className={inputClassName}
                value={filters.targetType}
                onChange={(event) =>
                  updateFilter("targetType", event.target.value)
                }
                placeholder="e.g. PROVIDER"
              />
            </FilterField>

            <FilterField label="Target ID">
              <input
                className={inputClassName}
                value={filters.targetId}
                onChange={(event) =>
                  updateFilter("targetId", event.target.value)
                }
                placeholder="Target identifier"
              />
            </FilterField>

            <FilterField label="Correlation ID">
              <input
                className={inputClassName}
                value={filters.correlationId}
                onChange={(event) =>
                  updateFilter("correlationId", event.target.value)
                }
                placeholder="Trace a request"
              />
            </FilterField>

            <FilterField label="From">
              <input
                type="datetime-local"
                className={inputClassName}
                value={filters.from}
                onChange={(event) => updateFilter("from", event.target.value)}
              />
            </FilterField>

            <FilterField label="To">
              <input
                type="datetime-local"
                className={inputClassName}
                value={filters.to}
                onChange={(event) => updateFilter("to", event.target.value)}
              />
            </FilterField>
          </div>

          {invalidDateRange && (
            <p className="flex items-center gap-2 text-xs text-[#b44343]">
              <AlertCircle className="h-4 w-4" />
              The start date cannot be after the end date.
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 border-t border-[#edf0eb] pt-4">
            <button
              type="submit"
              disabled={invalidDateRange}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#214d3c] px-4 text-sm font-medium text-white transition hover:bg-[#173e30] disabled:opacity-50"
            >
              <Search className="h-4 w-4" />
              Apply filters
            </button>

            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#dfe7df] px-4 text-sm font-medium text-[#587064] transition hover:bg-[#f5f8f4]"
            >
              <X className="h-4 w-4" />
              Clear filters
            </button>
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#e5eae4] bg-white">
        <div className="flex flex-col justify-between gap-2 border-b border-[#edf0eb] px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-sm font-semibold text-[#294438]">
              Administrative activity
            </h2>
            <p className="mt-0.5 text-xs text-[#89968d]">
              Newest records appear first.
            </p>
          </div>

          {result && (
            <span className="text-xs text-[#89968d]">
              {result.totalElements.toLocaleString("en-NG")} matching record(s)
            </span>
          )}
        </div>

        {auditQuery.isLoading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-sm text-[#829087]">
            <LoaderCircle className="h-7 w-7 animate-spin text-[#638b73]" />
            Loading audit records…
          </div>
        ) : auditQuery.isError ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <AlertCircle className="h-8 w-8 text-[#bd5555]" />
            <p className="mt-3 text-sm font-semibold text-[#294438]">
              Unable to load audit records
            </p>
            <p className="mt-1 max-w-md text-xs text-[#89968d]">
              The request could not be completed. Check your administrator
              session and try again.
            </p>
            <button
              type="button"
              onClick={() => auditQuery.refetch()}
              className="mt-4 rounded-lg border border-[#dfe7df] px-4 py-2 text-sm text-[#456354] hover:bg-[#f5f8f4]"
            >
              Try again
            </button>
          </div>
        ) : !result || result.content.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <Activity className="h-9 w-9 text-[#9bad9f]" />
            <p className="mt-3 text-sm font-semibold text-[#294438]">
              No audit records found
            </p>
            <p className="mt-1 text-xs text-[#89968d]">
              Try changing your filters or clearing the search criteria.
            </p>
          </div>
        ) : (
          <>
            <div className="divide-y divide-[#edf0eb]">
              {result.content.map((item) => {
                const expanded = expandedId === item.id;

                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() => setExpandedId(expanded ? null : item.id)}
                      aria-expanded={expanded}
                      className="grid w-full gap-3 px-5 py-4 text-left transition hover:bg-[#f8faf7] md:grid-cols-[minmax(0,1.7fr)_minmax(120px,0.8fr)_minmax(130px,0.9fr)_auto] md:items-center"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#294438]">
                          {formatAction(item.action)}
                        </p>
                        <p className="mt-1 truncate text-xs text-[#89968d]">
                          {item.targetType || "No target type"}{" "}
                          {item.targetId ? `· ${shortenId(item.targetId)}` : ""}
                        </p>
                      </div>

                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#9aa69e]">
                          Administrator
                        </p>
                        <p className="mt-1 truncate font-mono text-xs text-[#536b5e]">
                          {shortenId(item.actorAdminId)}
                        </p>
                      </div>

                      <div className="flex flex-col items-start gap-1.5">
                        <OutcomeLabel outcome={item.outcome} />
                        <span className="flex items-center gap-1 text-[11px] text-[#89968d]">
                          <Clock3 className="h-3 w-3" />
                          {formatDate(item.occurredAt)}
                        </span>
                      </div>

                      <ChevronDown
                        className={`h-4 w-4 text-[#8b9a90] transition-transform ${
                          expanded ? "rotate-180" : ""
                        }`}
                      />
                    </button>

                    {expanded && <AuditDetails item={item} />}
                  </div>
                );
              })}
            </div>

            <div className="flex flex-col gap-3 border-t border-[#edf0eb] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-[#89968d]">
                Showing page {result.number + 1} of{" "}
                {Math.max(result.totalPages, 1)}
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPage((current) => Math.max(0, current - 1));
                    setExpandedId(null);
                  }}
                  disabled={result.first || auditQuery.isFetching}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#dfe7df] px-3 text-xs font-medium text-[#536b5e] hover:bg-[#f5f8f4] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPage((current) => current + 1);
                    setExpandedId(null);
                  }}
                  disabled={result.last || auditQuery.isFetching}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#dfe7df] px-3 text-xs font-medium text-[#536b5e] hover:bg-[#f5f8f4] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      <div className="flex items-start gap-2 rounded-xl border border-[#e5eae4] bg-[#f7f9f5] p-4">
        <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-[#718a79]" />
        <p className="text-xs leading-5 text-[#74847a]">
          Audit records are presented as a read-only administrative history.
          This dashboard does not provide controls to modify or delete audit
          records.
        </p>
      </div>
    </div>
  );
}
