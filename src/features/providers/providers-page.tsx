"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";

import {
  AlertCircle,
  BriefcaseBusiness,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  RefreshCw,
  Search,
  ShieldCheck,
  Star,
  UserRound,
} from "lucide-react";

import type {
  AdminProvider,
  ProviderDirectoryParams,
  ProviderSortField,
  ProviderType,
} from "@/api/types/provider.types";

import { useProviders } from "@/features/providers/hooks/use-providers";
import { useAdminSession } from "@/features/auth/providers/admin-session-provider";

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;

  return "Something went wrong. Please try again.";
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getProviderName(provider: AdminProvider) {
  if (provider.providerType === "BUSINESS") {
    return provider.businessName || provider.displayName || "Unnamed business";
  }

  const personalName = [provider.firstName, provider.lastName]
    .filter(Boolean)
    .join(" ");

  return provider.displayName || personalName || "Unnamed provider";
}

function AccountStatus({ active }: { active: boolean }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        active ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
      }`}
    >
      {active ? "Active" : "Suspended"}
    </span>
  );
}

function IdentityStatus({ verified }: { verified: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
        verified ? "text-emerald-700" : "text-amber-700"
      }`}
    >
      <ShieldCheck className="h-3.5 w-3.5" />
      {verified ? "Verified" : "Not verified"}
    </span>
  );
}

function ProviderRow({ provider }: { provider: AdminProvider }) {
  const name = getProviderName(provider);
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <tr className="border-b border-[#edf0eb] last:border-0 hover:bg-[#fafcf9]">
      <td className="px-5 py-4">
        <div className="flex min-w-[230px] items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e5eee6] text-xs font-bold text-[#245640]">
            {initials || "PR"}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#294638]">
              {name}
            </p>
            <p className="mt-0.5 truncate text-xs text-[#8a968e]">
              {provider.email || "No email available"}
            </p>
          </div>
        </div>
      </td>

      <td className="px-5 py-4">
        <span className="inline-flex items-center gap-1.5 rounded-md border border-[#e5ebe4] bg-[#f7f9f6] px-2 py-1 text-[10px] font-medium text-[#5d7063]">
          {provider.providerType === "BUSINESS" ? (
            <BriefcaseBusiness className="h-3 w-3" />
          ) : (
            <UserRound className="h-3 w-3" />
          )}
          {provider.providerType === "BUSINESS" ? "Business" : "Individual"}
        </span>
      </td>

      <td className="px-5 py-4">
        <p className="max-w-[180px] truncate text-xs text-[#52675a]">
          {provider.category || "—"}
        </p>
      </td>

      <td className="px-5 py-4">
        <AccountStatus active={provider.accountActive} />
      </td>

      <td className="px-5 py-4">
        <IdentityStatus verified={provider.identityVerified} />
      </td>

      <td className="px-5 py-4">
        <div className="flex items-center gap-1.5 text-xs text-[#52675a]">
          <Star className="h-3.5 w-3.5 fill-[#d4a64d] text-[#d4a64d]" />
          <span className="font-semibold">
            {provider.averageRating.toFixed(1)}
          </span>
          <span className="text-[#9aa69d]">({provider.ratingCount})</span>
        </div>
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-xs text-[#7e8d83]">
        {formatDate(provider.createdAt)}
      </td>

      <td className="px-5 py-4 text-right">
        <Link
          href={`/providers/${provider.providerProfileId}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#52745d] transition hover:text-[#173d32]"
        >
          View details
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </td>
    </tr>
  );
}

export function ProvidersPage() {
  const { hasPermission } = useAdminSession();
  const canRead = hasPermission("PROVIDER_READ");

  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);

  const [providerType, setProviderType] = useState<"ALL" | ProviderType>("ALL");
  const [accountStatus, setAccountStatus] = useState("ALL");
  const [identityStatus, setIdentityStatus] = useState("ALL");
  const [category, setCategory] = useState("");
  const [sortBy, setSortBy] = useState<ProviderSortField>("createdAt");
  const [direction, setDirection] = useState<"asc" | "desc">("desc");
  const [page, setPage] = useState(0);

  const params = useMemo<ProviderDirectoryParams>(
    () => ({
      q: deferredSearch.trim() || undefined,
      category: category.trim() || undefined,
      providerType: providerType === "ALL" ? undefined : providerType,
      accountActive:
        accountStatus === "ALL" ? undefined : accountStatus === "true",
      identityVerified:
        identityStatus === "ALL" ? undefined : identityStatus === "true",
      page,
      size: 20,
      sortBy,
      direction,
    }),
    [
      deferredSearch,
      category,
      providerType,
      accountStatus,
      identityStatus,
      page,
      sortBy,
      direction,
    ],
  );

  const { data, isPending, isError, error, refetch, isFetching } = useProviders(
    params,
    canRead,
  );

  const providers = data?.content ?? [];

  function resetPage() {
    setPage(0);
  }

  if (!canRead) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="max-w-md rounded-2xl border border-[#e5eae3] bg-white p-8 text-center shadow-sm">
          <ShieldCheck className="mx-auto h-9 w-9 text-[#a1afa4]" />
          <h1 className="mt-4 text-lg font-semibold text-[#173d32]">
            Access restricted
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#829087]">
            Your administrator account does not have permission to view
            providers.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-7 pb-10">
      <div>
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#829589]">
          <BriefcaseBusiness className="h-4 w-4" />
          Platform management
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-[#173d32] sm:text-[28px]">
          Providers
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#829087]">
          Review provider profiles, account status, identity verification,
          categories, and platform performance.
        </p>
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#e7ebe5] bg-white shadow-[0_2px_12px_rgba(22,48,35,0.025)]">
        <div className="flex flex-col gap-4 border-b border-[#edf0eb] p-5">
          <div>
            <h2 className="text-sm font-semibold text-[#294638]">
              Provider directory
            </h2>
            <p className="mt-1 text-xs text-[#94a097]">
              {data
                ? `${data.totalElements.toLocaleString()} providers found`
                : "Browse registered individual and business providers"}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-6">
            <div className="relative min-w-0 sm:col-span-2 xl:col-span-2">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9aa69d]" />
              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  resetPage();
                }}
                placeholder="Search name, email, phone..."
                aria-label="Search providers"
                maxLength={150}
                className="h-10 w-full rounded-lg border border-[#e3e9e1] bg-[#fcfdfb] pl-9 pr-3 text-xs text-[#294638] outline-none transition placeholder:text-[#a5afa8] focus:border-[#82a88e]"
              />
            </div>

            <input
              value={category}
              onChange={(event) => {
                setCategory(event.target.value);
                resetPage();
              }}
              placeholder="Exact category"
              aria-label="Filter by exact category"
              maxLength={150}
              className="h-10 rounded-lg border border-[#e3e9e1] bg-[#fcfdfb] px-3 text-xs text-[#52675a] outline-none focus:border-[#82a88e]"
            />

            <select
              value={providerType}
              onChange={(event) => {
                setProviderType(event.target.value as "ALL" | ProviderType);
                resetPage();
              }}
              aria-label="Filter by provider type"
              className="h-10 rounded-lg border border-[#e3e9e1] bg-[#fcfdfb] px-3 text-xs text-[#52675a] outline-none focus:border-[#82a88e]"
            >
              <option value="ALL">All provider types</option>
              <option value="INDIVIDUAL">Individual</option>
              <option value="BUSINESS">Business</option>
            </select>

            <select
              value={accountStatus}
              onChange={(event) => {
                setAccountStatus(event.target.value);
                resetPage();
              }}
              aria-label="Filter by account status"
              className="h-10 rounded-lg border border-[#e3e9e1] bg-[#fcfdfb] px-3 text-xs text-[#52675a] outline-none focus:border-[#82a88e]"
            >
              <option value="ALL">All account statuses</option>
              <option value="true">Active</option>
              <option value="false">Suspended</option>
            </select>

            <select
              value={identityStatus}
              onChange={(event) => {
                setIdentityStatus(event.target.value);
                resetPage();
              }}
              aria-label="Filter by identity verification"
              className="h-10 rounded-lg border border-[#e3e9e1] bg-[#fcfdfb] px-3 text-xs text-[#52675a] outline-none focus:border-[#82a88e]"
            >
              <option value="ALL">All identity statuses</option>
              <option value="true">Verified</option>
              <option value="false">Not verified</option>
            </select>

            <select
              value={sortBy}
              onChange={(event) => {
                setSortBy(event.target.value as ProviderSortField);
                resetPage();
              }}
              aria-label="Sort providers by"
              className="h-10 rounded-lg border border-[#e3e9e1] bg-[#fcfdfb] px-3 text-xs text-[#52675a] outline-none focus:border-[#82a88e]"
            >
              <option value="createdAt">Date joined</option>
              <option value="displayName">Display name</option>
              <option value="email">Email</option>
              <option value="averageRating">Average rating</option>
              <option value="ratingCount">Rating count</option>
            </select>

            <select
              value={direction}
              onChange={(event) => {
                setDirection(event.target.value as "asc" | "desc");
                resetPage();
              }}
              aria-label="Sort direction"
              className="h-10 rounded-lg border border-[#e3e9e1] bg-[#fcfdfb] px-3 text-xs text-[#52675a] outline-none focus:border-[#82a88e]"
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </div>
        </div>

        {isFetching && !isPending && (
          <div
            className="flex items-center gap-2 border-b border-[#edf0eb] bg-[#f8faf7] px-5 py-2.5 text-xs font-medium text-[#718078]"
            role="status"
            aria-live="polite"
          >
            <LoaderCircle className="h-3.5 w-3.5 animate-spin text-[#397354]" />
            Updating provider directory...
          </div>
        )}

        {isPending ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-[#829087]">
            <LoaderCircle className="h-5 w-5 animate-spin text-[#397354]" />
            Loading providers...
          </div>
        ) : isError ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <AlertCircle className="h-8 w-8 text-red-400" />
            <p className="mt-3 text-sm font-semibold text-[#294638]">
              Unable to load providers
            </p>
            <p className="mt-1 max-w-md text-xs leading-5 text-[#89958d]">
              {getErrorMessage(error)}
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#173d32] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
              />
              {isFetching ? "Retrying..." : "Try again"}
            </button>
          </div>
        ) : providers.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <BriefcaseBusiness className="h-9 w-9 text-[#b0bcb2]" />
            <p className="mt-3 text-sm font-semibold text-[#294638]">
              No providers found
            </p>
            <p className="mt-1 max-w-sm text-xs leading-5 text-[#89958d]">
              Try changing your search or filters.
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1150px] border-collapse text-left">
                <thead>
                  <tr className="bg-[#fafbf9]">
                    {[
                      "Provider",
                      "Type",
                      "Category",
                      "Account",
                      "Identity",
                      "Rating",
                      "Joined",
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#96a198]"
                      >
                        {heading}
                      </th>
                    ))}
                    <th className="px-5 py-3 text-right text-[10px] font-bold uppercase tracking-[0.12em] text-[#96a198]">
                      Details
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {providers.map((provider) => (
                    <ProviderRow
                      key={provider.providerProfileId}
                      provider={provider}
                    />
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col gap-3 border-t border-[#edf0eb] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-[#829087]">
                Showing{" "}
                <span className="font-semibold text-[#40574a]">
                  {data.page * data.size + 1}
                </span>{" "}
                to{" "}
                <span className="font-semibold text-[#40574a]">
                  {Math.min((data.page + 1) * data.size, data.totalElements)}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-[#40574a]">
                  {data.totalElements.toLocaleString()}
                </span>{" "}
                providers
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((current) => Math.max(0, current - 1))}
                  disabled={data.first || isFetching}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#e3e9e1] px-3 text-xs font-medium text-[#52675a] transition hover:bg-[#f7f9f6] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Previous
                </button>

                <span className="px-2 text-xs font-medium text-[#718078]">
                  Page {data.page + 1} of {Math.max(data.totalPages, 1)}
                </span>

                <button
                  type="button"
                  onClick={() =>
                    setPage((current) =>
                      Math.min(data.totalPages - 1, current + 1),
                    )
                  }
                  disabled={data.last || isFetching}
                  className="inline-flex h-9 items-center gap-1 rounded-lg border border-[#e3e9e1] px-3 text-xs font-medium text-[#52675a] transition hover:bg-[#f7f9f6] disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
