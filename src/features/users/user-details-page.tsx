"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  LoaderCircle,
  MapPin,
  ShieldCheck,
  UserRound,
  UserRoundX,
} from "lucide-react";

import type { PlatformUser } from "@/api/types/user.types";

import {
  useUser,
  useUserAccountAction,
} from "@/features/users/hooks/use-users";

import { useAdminSession } from "@/features/auth/providers/admin-session-provider";

type AccountAction = "suspend" | "reactivate";

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;

  return "The operation could not be completed. Please try again.";
}

function formatDate(value: string | null | undefined) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatRole(role: string) {
  return role
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function DetailField({
  label,
  value,
}: {
  label: string;
  value: string | null | undefined;
}) {
  return (
    <div className="min-w-0">
      <p className="text-xs font-medium text-[#96a198]">{label}</p>
      <p className="mt-1 break-words text-sm font-medium text-[#294638]">
        {value || "—"}
      </p>
    </div>
  );
}

function ReasonDialog({
  action,
  pending,
  onClose,
  onSubmit,
}: {
  action: AccountAction;
  pending: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => void;
}) {
  const [reason, setReason] = useState("");

  const isSuspending = action === "suspend";
  const title = isSuspending
    ? "Suspend user account"
    : "Reactivate user account";

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedReason = reason.trim();

    if (normalizedReason.length < 5 || normalizedReason.length > 1000) {
      return;
    }

    onSubmit(normalizedReason);
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#081b15]/55 px-4 py-6 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="user-action-title"
        className="w-full max-w-md rounded-2xl border border-[#e5e9e3] bg-white p-6 shadow-2xl"
      >
        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 items-center justify-center rounded-xl ${
              isSuspending
                ? "bg-red-50 text-red-700"
                : "bg-emerald-50 text-emerald-700"
            }`}
          >
            {isSuspending ? (
              <UserRoundX className="h-5 w-5" />
            ) : (
              <CheckCircle2 className="h-5 w-5" />
            )}
          </div>

          <h2
            id="user-action-title"
            className="text-lg font-semibold text-[#173d32]"
          >
            {title}
          </h2>
        </div>

        <p className="mt-3 text-sm leading-6 text-[#829087]">
          {isSuspending
            ? "The user will no longer be able to access the platform while the account is disabled."
            : "This will restore the user's ability to access the platform."}{" "}
          Provide a reason for the administrative action.
        </p>

        <label
          htmlFor="user-action-reason"
          className="mb-2 mt-5 block text-xs font-semibold text-[#40574a]"
        >
          Reason
        </label>

        <textarea
          id="user-action-reason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          required
          minLength={5}
          maxLength={1000}
          rows={4}
          placeholder="Explain why this action is necessary..."
          className="w-full resize-y rounded-xl border border-[#dfe6de] px-3.5 py-3 text-sm text-[#173d32] outline-none focus:border-[#6c9c7c] focus:ring-2 focus:ring-[#6c9c7c]/15"
        />

        <div className="mt-1 flex justify-between text-[11px] text-[#9aa59d]">
          <span>Minimum 5 characters</span>
          <span>{reason.length}/1000</span>
        </div>

        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="h-10 rounded-lg px-4 text-sm font-medium text-[#718078] transition hover:bg-[#f0f3ef] disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={pending || reason.trim().length < 5}
            className={`inline-flex h-10 items-center gap-2 rounded-lg px-5 text-sm font-semibold text-white disabled:opacity-50 ${
              isSuspending
                ? "bg-red-700 hover:bg-red-800"
                : "bg-[#173d32] hover:bg-[#245640]"
            }`}
          >
            {pending && <LoaderCircle className="h-4 w-4 animate-spin" />}
            {pending
              ? "Processing..."
              : isSuspending
                ? "Suspend account"
                : "Reactivate account"}
          </button>
        </div>
      </form>
    </div>
  );
}

function UserProfileCard({ user }: { user: PlatformUser }) {
  const initials = user.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <section className="rounded-2xl border border-[#e7ebe5] bg-white p-6">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[#e5eee6] text-xl font-bold text-[#245640]">
          {initials || "US"}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-semibold text-[#173d32]">
            {user.fullName}
          </h2>

          <p className="mt-1 break-all text-sm text-[#829087]">{user.email}</p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                user.enabled
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              {user.enabled ? "Enabled" : "Suspended"}
            </span>

            <span
              className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                user.emailVerified
                  ? "bg-blue-50 text-blue-700"
                  : "bg-amber-50 text-amber-700"
              }`}
            >
              {user.emailVerified ? "Email verified" : "Email unverified"}
            </span>

            {user.roles.map((role) => (
              <span
                key={role}
                className="rounded-full border border-[#e5ebe4] bg-[#f7f9f6] px-3 py-1 text-[11px] font-medium text-[#5d7063]"
              >
                {formatRole(role)}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function UserDetailsPage({ userId }: { userId: string }) {
  const { hasPermission } = useAdminSession();

  const canRead = hasPermission("USER_READ");
  const canSuspend = hasPermission("USER_SUSPEND");
  const canReactivate = hasPermission("USER_REACTIVATE");

  const {
    data: user,
    isPending,
    isError,
    error,
    refetch,
  } = useUser(userId, canRead);

  const actionMutation = useUserAccountAction();

  const [action, setAction] = useState<AccountAction | null>(null);
  const [operationError, setOperationError] = useState<string | null>(null);
  const [operationMessage, setOperationMessage] = useState<string | null>(null);

  async function submitAccountAction(reason: string) {
    if (!user || !action) return;

    setOperationError(null);
    setOperationMessage(null);

    try {
      const updatedUser = await actionMutation.mutateAsync({
        userId,
        action,
        request: { reason },
      });

      setAction(null);

      setOperationMessage(
        action === "suspend"
          ? `${updatedUser.fullName}'s account has been suspended.`
          : `${updatedUser.fullName}'s account has been reactivated.`,
      );
    } catch (error) {
      setOperationError(getErrorMessage(error));
    }
  }

  if (!canRead) {
    return (
      <div className="rounded-2xl border border-[#e5eae3] bg-white p-8 text-center">
        <ShieldCheck className="mx-auto h-9 w-9 text-[#a1afa4]" />

        <h1 className="mt-4 text-lg font-semibold text-[#173d32]">
          Access restricted
        </h1>

        <p className="mt-2 text-sm text-[#829087]">
          You do not have permission to view user details.
        </p>
      </div>
    );
  }

  if (isPending) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-[#829087]">
        <LoaderCircle className="h-5 w-5 animate-spin text-[#397354]" />
        Loading user...
      </div>
    );
  }

  if (isError || !user) {
    return (
      <div className="rounded-2xl border border-[#e7ebe5] bg-white p-8 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-red-400" />

        <h1 className="mt-3 text-lg font-semibold text-[#173d32]">
          Unable to load user
        </h1>

        <p className="mt-2 text-sm text-[#829087]">{getErrorMessage(error)}</p>

        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-4 rounded-lg bg-[#173d32] px-4 py-2 text-xs font-semibold text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  const profile = user.profile;

  const location = [
    profile?.area,
    profile?.city,
    profile?.state,
    profile?.country,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-6 pb-10">
      <div>
        <Link
          href="/users"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#718078] transition hover:text-[#173d32]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to users
        </Link>

        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#829589]">
            Platform management
          </p>

          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#173d32] sm:text-[28px]">
            User details
          </h1>
        </div>
      </div>

      <UserProfileCard user={user} />

      {operationMessage && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          {operationMessage}
        </div>
      )}

      {operationError && (
        <div className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {operationError}
        </div>
      )}

      <section className="rounded-2xl border border-[#e7ebe5] bg-white p-6">
        <div className="flex items-center gap-2">
          <UserRound className="h-4 w-4 text-[#6e9478]" />
          <h2 className="text-sm font-semibold text-[#294638]">
            Account information
          </h2>
        </div>

        <div className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
          <DetailField label="User ID" value={user.userId} />
          <DetailField label="Full name" value={user.fullName} />
          <DetailField label="Email address" value={user.email} />
          <DetailField
            label="Account status"
            value={user.enabled ? "Enabled" : "Suspended"}
          />
          <DetailField
            label="Email verification"
            value={user.emailVerified ? "Verified" : "Unverified"}
          />
          <DetailField
            label="Platform roles"
            value={user.roles.map(formatRole).join(", ")}
          />
          <DetailField
            label="Account created"
            value={formatDate(user.createdAt)}
          />
          <DetailField
            label="Last updated"
            value={formatDate(user.updatedAt)}
          />
        </div>
      </section>

      <section className="rounded-2xl border border-[#e7ebe5] bg-white p-6">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-[#6e9478]" />
          <h2 className="text-sm font-semibold text-[#294638]">User profile</h2>
        </div>

        {profile ? (
          <div className="mt-6 grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
            <DetailField label="First name" value={profile.firstName} />
            <DetailField label="Last name" value={profile.lastName} />
            <DetailField label="Profile email" value={profile.email} />
            <DetailField label="Phone number" value={profile.phone} />
            <DetailField label="Country" value={profile.country} />
            <DetailField label="State" value={profile.state} />
            <DetailField label="City" value={profile.city} />
            <DetailField label="Area" value={profile.area} />
            <DetailField
              label="Member since"
              value={formatDate(profile.memberSince)}
            />
            <DetailField
              label="Location last updated"
              value={formatDate(profile.locationUpdatedAt)}
            />
            <DetailField label="Combined location" value={location} />
          </div>
        ) : (
          <div className="mt-5 rounded-xl border border-dashed border-[#dfe6de] bg-[#fafcf9] p-5">
            <p className="text-sm font-medium text-[#52675a]">
              Profile information unavailable
            </p>
            <p className="mt-1 text-xs leading-5 text-[#89958d]">
              Auth Service returned the account, but no matching profile
              information was provided by User Service.
            </p>
          </div>
        )}
      </section>

      <section className="rounded-2xl border border-[#e7ebe5] bg-white p-6">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-[#6e9478]" />
          <h2 className="text-sm font-semibold text-[#294638]">
            Account actions
          </h2>
        </div>

        <p className="mt-2 text-xs leading-5 text-[#829087]">
          Account actions are processed by Admin Service through Auth Service. A
          reason is required and the outcome is recorded in the administrative
          audit log.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          {user.enabled && canSuspend && (
            <button
              type="button"
              onClick={() => {
                setOperationError(null);
                setOperationMessage(null);
                setAction("suspend");
              }}
              disabled={actionMutation.isPending}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-red-200 px-4 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
            >
              <UserRoundX className="h-4 w-4" />
              Suspend account
            </button>
          )}

          {!user.enabled && canReactivate && (
            <button
              type="button"
              onClick={() => {
                setOperationError(null);
                setOperationMessage(null);
                setAction("reactivate");
              }}
              disabled={actionMutation.isPending}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#173d32] px-4 text-xs font-semibold text-white transition hover:bg-[#245640] disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              Reactivate account
            </button>
          )}

          {!user.enabled && !canReactivate && (
            <p className="text-xs text-[#929d95]">
              You do not have permission to reactivate this account.
            </p>
          )}

          {user.enabled && !canSuspend && (
            <p className="text-xs text-[#929d95]">
              You do not have permission to suspend this account.
            </p>
          )}
        </div>
      </section>

      {action && (
        <ReasonDialog
          action={action}
          pending={actionMutation.isPending}
          onClose={() => setAction(null)}
          onSubmit={submitAccountAction}
        />
      )}
    </div>
  );
}
