"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";

import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  MailCheck,
  MailX,
  MapPin,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
} from "lucide-react";

import type {
  PlatformUser,
  PlatformUserRole,
  UserDirectoryParams,
} from "@/api/types/user.types";

import { useUsers } from "@/features/users/hooks/use-users";
import { useAdminSession } from "@/features/auth/providers/admin-session-provider";

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;

  return "Something went wrong. Please try again.";
}

function formatRole(role: PlatformUserRole) {
  return role
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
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

function AccountStatus({ enabled }: { enabled: boolean }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        enabled ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
      }`}
    >
      {enabled ? "Enabled" : "Suspended"}
    </span>
  );
}

function VerificationStatus({ verified }: { verified: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
        verified ? "text-emerald-700" : "text-amber-700"
      }`}
    >
      {verified ? (
        <MailCheck className="h-3.5 w-3.5" />
      ) : (
        <MailX className="h-3.5 w-3.5" />
      )}

      {verified ? "Verified" : "Unverified"}
    </span>
  );
}

function UserRow({ user }: { user: PlatformUser }) {
  const initials = user.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const location = [
    user.profile?.city,
    user.profile?.state,
    user.profile?.country,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <tr className="border-b border-[#edf0eb] last:border-0 hover:bg-[#fafcf9]">
      <td className="px-5 py-4">
        <div className="flex min-w-[220px] items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e5eee6] text-xs font-bold text-[#245640]">
            {initials || "US"}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#294638]">
              {user.fullName}
            </p>

            <p className="mt-0.5 truncate text-xs text-[#8a968e]">
              {user.email}
            </p>
          </div>
        </div>
      </td>

      <td className="px-5 py-4">
        <div className="flex max-w-[220px] flex-wrap gap-1.5">
          {user.roles.map((role) => (
            <span
              key={role}
              className="rounded-md border border-[#e5ebe4] bg-[#f7f9f6] px-2 py-1 text-[10px] font-medium text-[#5d7063]"
            >
              {formatRole(role)}
            </span>
          ))}
        </div>
      </td>

      <td className="px-5 py-4">
        <AccountStatus enabled={user.enabled} />
      </td>

      <td className="px-5 py-4">
        <VerificationStatus verified={user.emailVerified} />
      </td>

      <td className="px-5 py-4">
        <div className="flex max-w-[190px] items-center gap-1.5 text-xs text-[#7e8d83]">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-[#a0aca3]" />
          <span className="truncate">{location || "Profile unavailable"}</span>
        </div>
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-xs text-[#7e8d83]">
        {formatDate(user.createdAt)}
      </td>

      <td className="px-5 py-4 text-right">
        <Link
          href={`/users/${user.userId}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#52745d] transition hover:text-[#173d32]"
        >
          View details
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </td>
    </tr>
  );
}

export function UsersPage() {
  const { hasPermission } = useAdminSession();

  const canRead = hasPermission("USER_READ");

  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);

  const [roleFilter, setRoleFilter] = useState<"ALL" | PlatformUserRole>("ALL");

  const [enabledFilter, setEnabledFilter] = useState("ALL");

  const [verificationFilter, setVerificationFilter] = useState("ALL");

  const [page, setPage] = useState(0);

  const pageSize = 20;

  const params = useMemo<UserDirectoryParams>(
    () => ({
      search: deferredSearch.trim() || undefined,

      role: roleFilter === "ALL" ? undefined : roleFilter,

      enabled: enabledFilter === "ALL" ? undefined : enabledFilter === "true",

      emailVerified:
        verificationFilter === "ALL"
          ? undefined
          : verificationFilter === "true",

      page,
      size: pageSize,
    }),
    [deferredSearch, roleFilter, enabledFilter, verificationFilter, page],
  );

  const { data, isPending, isError, error, refetch, isFetching } = useUsers(
    params,
    canRead,
  );

  const users = data?.content ?? [];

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
            Your administrator account does not have permission to view platform
            users.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-7 pb-10">
      {/* Page heading */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#829589]">
          <Users className="h-4 w-4" />
          Platform management
        </div>

        <h1 className="text-2xl font-semibold tracking-tight text-[#173d32] sm:text-[28px]">
          Users
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-[#829087]">
          View and manage registered Provia platform accounts, including
          customers and providers.
        </p>
      </div>

      {/* User directory */}
      <section className="overflow-hidden rounded-2xl border border-[#e7ebe5] bg-white shadow-[0_2px_12px_rgba(22,48,35,0.025)]">
        {/* Search and filters */}
        <div className="flex flex-col gap-4 border-b border-[#edf0eb] p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#294638]">
              User directory
            </h2>

            <p className="mt-1 text-xs text-[#94a097]">
              {data
                ? `${data.totalElements.toLocaleString()} platform accounts found`
                : "Browse registered platform accounts"}
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {/* Search */}
            <div className="relative min-w-0 sm:col-span-2 lg:col-span-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9aa69d]" />

              <input
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  resetPage();
                }}
                placeholder="Search name or email"
                aria-label="Search users"
                maxLength={150}
                className="h-10 w-full rounded-lg border border-[#e3e9e1] bg-[#fcfdfb] pl-9 pr-3 text-xs text-[#294638] outline-none transition placeholder:text-[#a5afa8] focus:border-[#82a88e]"
              />
            </div>

            {/* Role filter */}
            <select
              value={roleFilter}
              onChange={(event) => {
                setRoleFilter(event.target.value as "ALL" | PlatformUserRole);
                resetPage();
              }}
              aria-label="Filter users by role"
              className="h-10 rounded-lg border border-[#e3e9e1] bg-[#fcfdfb] px-3 text-xs text-[#52675a] outline-none focus:border-[#82a88e]"
            >
              <option value="ALL">All roles</option>
              <option value="USER">User role</option>
              <option value="PROVIDER">Provider role</option>
              <option value="ADMIN">Administrator role</option>
            </select>

            {/* Account status filter */}
            <select
              value={enabledFilter}
              onChange={(event) => {
                setEnabledFilter(event.target.value);
                resetPage();
              }}
              aria-label="Filter users by account status"
              className="h-10 rounded-lg border border-[#e3e9e1] bg-[#fcfdfb] px-3 text-xs text-[#52675a] outline-none focus:border-[#82a88e]"
            >
              <option value="ALL">All account statuses</option>
              <option value="true">Enabled</option>
              <option value="false">Suspended</option>
            </select>

            {/* Email verification filter */}
            <select
              value={verificationFilter}
              onChange={(event) => {
                setVerificationFilter(event.target.value);
                resetPage();
              }}
              aria-label="Filter users by email verification"
              className="h-10 rounded-lg border border-[#e3e9e1] bg-[#fcfdfb] px-3 text-xs text-[#52675a] outline-none focus:border-[#82a88e]"
            >
              <option value="ALL">All verification statuses</option>
              <option value="true">Email verified</option>
              <option value="false">Email unverified</option>
            </select>
          </div>
        </div>

        {/* placeholderData keeps previous results visible during a query change. */}
        {isFetching && !isPending && (
          <div
            className="flex items-center gap-2 border-b border-[#edf0eb] bg-[#f8faf7] px-5 py-2.5 text-xs font-medium text-[#718078]"
            role="status"
            aria-live="polite"
          >
            <LoaderCircle className="h-3.5 w-3.5 animate-spin text-[#397354]" />
            Updating directory results...
          </div>
        )}

        {/* Loading */}
        {isPending ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-[#829087]">
            <LoaderCircle className="h-5 w-5 animate-spin text-[#397354]" />
            Loading users...
          </div>
        ) : isError ? (
          /* Error */
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <AlertCircle className="h-8 w-8 text-red-400" />

            <p className="mt-3 text-sm font-semibold text-[#294638]">
              Unable to load users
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
        ) : users.length === 0 ? (
          /* Empty state */
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <Users className="h-9 w-9 text-[#b0bcb2]" />

            <p className="mt-3 text-sm font-semibold text-[#294638]">
              No users found
            </p>

            <p className="mt-1 max-w-sm text-xs leading-5 text-[#89958d]">
              {search ||
              enabledFilter !== "ALL" ||
              verificationFilter !== "ALL" ||
              roleFilter !== "ALL"
                ? "Try changing your search or filters."
                : "Registered platform accounts will appear here."}
            </p>
          </div>
        ) : (
          <>
            {/* Directory table */}
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1100px] border-collapse text-left">
                <thead>
                  <tr className="bg-[#fafbf9]">
                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#96a198]">
                      User
                    </th>

                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#96a198]">
                      Roles
                    </th>

                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#96a198]">
                      Account
                    </th>

                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#96a198]">
                      Email verification
                    </th>

                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#96a198]">
                      Location
                    </th>

                    <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#96a198]">
                      Joined
                    </th>

                    <th className="px-5 py-3 text-right text-[10px] font-bold uppercase tracking-[0.12em] text-[#96a198]">
                      Details
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {users.map((user) => (
                    <UserRow key={user.userId} user={user} />
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            <div className="flex flex-col gap-3 border-t border-[#edf0eb] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-xs text-[#829087]">
                Showing{" "}
                <span className="font-semibold text-[#40574a]">
                  {data.number * data.size + 1}
                </span>{" "}
                to{" "}
                <span className="font-semibold text-[#40574a]">
                  {Math.min((data.number + 1) * data.size, data.totalElements)}
                </span>{" "}
                of{" "}
                <span className="font-semibold text-[#40574a]">
                  {data.totalElements.toLocaleString()}
                </span>{" "}
                users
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
                  Page {data.number + 1} of {Math.max(data.totalPages, 1)}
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

      {/* Architecture information */}
      <div className="flex items-start gap-3 rounded-xl border border-[#e7ebe5] bg-[#f8faf7] p-4">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#6e9478]" />

        <p className="text-xs leading-5 text-[#829087]">
          Account status, identity information and email verification are
          retrieved from Auth Service through Admin Service. Profile information
          is enriched by User Service. Administrative account actions are
          permission-controlled and audited.
        </p>
      </div>
    </div>
  );
}
