"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  LoaderCircle,
  Shield,
  ShieldAlert,
  UserRound,
  UserX,
} from "lucide-react";

import type {
  AdminAccount,
  AdminAccountStatus,
  AdminRole,
} from "@/api/types/administrator.types";

import {
  useAdministrator,
  useAdministratorAction,
  useAdministratorRoleMutation,
} from "@/features/administrators/hooks/use-administrators";

import { useAdminSession } from "@/features/auth/providers/admin-session-provider";

const AVAILABLE_ROLES: AdminRole[] = [
  "OPERATIONS_ADMIN",
  "VERIFICATION_ADMIN",
  "FINANCE_ADMIN",
  "SUPPORT_ADMIN",
  "CONTENT_MODERATOR",
  "CATALOG_ADMIN",
  "ANALYST",
];

const ROLE_LABELS: Record<AdminRole, string> = {
  SUPER_ADMIN: "Super administrator",
  OPERATIONS_ADMIN: "Operations administrator",
  VERIFICATION_ADMIN: "Verification administrator",
  FINANCE_ADMIN: "Finance administrator",
  SUPPORT_ADMIN: "Support administrator",
  CONTENT_MODERATOR: "Content moderator",
  CATALOG_ADMIN: "Catalogue administrator",
  ANALYST: "Analyst",
};

const STATUS_STYLES: Record<AdminAccountStatus, string> = {
  INVITED: "bg-blue-50 text-blue-700",
  PENDING_ACTIVATION: "bg-amber-50 text-amber-700",
  ACTIVE: "bg-emerald-50 text-emerald-700",
  SUSPENDED: "bg-orange-50 text-orange-700",
  DEACTIVATED: "bg-slate-100 text-slate-600",
};

type AccountAction = "suspend" | "reinstate" | "deactivate";

interface ReasonDialogProps {
  title: string;
  description: string;
  submitLabel: string;
  pending: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => void;
}

function ReasonDialog({
  title,
  description,
  submitLabel,
  pending,
  onClose,
  onSubmit,
}: ReasonDialogProps) {
  const [reason, setReason] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (reason.trim().length === 0) return;

    onSubmit(reason.trim());
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#081b15]/55 px-4 py-6 backdrop-blur-sm">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md rounded-2xl border border-[#e5e9e3] bg-white p-6 shadow-2xl"
      >
        <h2 className="text-lg font-semibold text-[#173d32]">{title}</h2>

        <p className="mt-2 text-sm leading-6 text-[#829087]">{description}</p>

        <label
          htmlFor="admin-action-reason"
          className="mb-2 mt-5 block text-xs font-semibold text-[#40574a]"
        >
          Reason
        </label>

        <textarea
          id="admin-action-reason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          required
          maxLength={1000}
          rows={4}
          placeholder="Explain why this action is necessary..."
          className="w-full resize-y rounded-xl border border-[#dfe6de] px-3.5 py-3 text-sm text-[#173d32] outline-none focus:border-[#6c9c7c] focus:ring-2 focus:ring-[#6c9c7c]/15"
        />

        <p className="mt-1 text-right text-[11px] text-[#9aa59d]">
          {reason.length}/1000
        </p>

        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={pending}
            className="h-10 rounded-lg px-4 text-sm font-medium text-[#718078] hover:bg-[#f0f3ef] disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={pending || !reason.trim()}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#173d32] px-5 text-sm font-semibold text-white hover:bg-[#245640] disabled:opacity-50"
          >
            {pending && <LoaderCircle className="h-4 w-4 animate-spin" />}
            {pending ? "Processing..." : submitLabel}
          </button>
        </div>
      </form>
    </div>
  );
}

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function formatStatus(status: AdminAccountStatus) {
  return status.replaceAll("_", " ");
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  return "The operation could not be completed.";
}

function DetailField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs font-medium text-[#96a198]">{label}</p>
      <p className="mt-1 break-all text-sm font-medium text-[#294638]">
        {value}
      </p>
    </div>
  );
}

function AdministratorProfile({
  administrator,
}: {
  administrator: AdminAccount;
}) {
  const initials = administrator.fullName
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
          {initials || "AD"}
        </div>

        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-semibold text-[#173d32]">
            {administrator.fullName}
          </h2>
          <p className="mt-1 break-all text-sm text-[#829087]">
            {administrator.email}
          </p>

          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span
              className={`rounded-full px-3 py-1 text-[11px] font-semibold ${STATUS_STYLES[administrator.status]}`}
            >
              {formatStatus(administrator.status)}
            </span>

            {administrator.roles.map((role) => (
              <span
                key={role}
                className="rounded-full border border-[#e5ebe4] bg-[#f7f9f6] px-3 py-1 text-[11px] font-medium text-[#5d7063]"
              >
                {ROLE_LABELS[role]}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

interface ActionState {
  type: "account" | "role";
  action?: AccountAction;
  operation?: "assign" | "remove";
  role?: AdminRole;
}

export function AdministratorDetailsPage({
  adminAccountId,
}: {
  adminAccountId: string;
}) {
  const { administrator: currentAdministrator, hasPermission } =
    useAdminSession();

  const canRead = hasPermission("ADMIN_READ");
  const canSuspend = hasPermission("ADMIN_SUSPEND");
  const canDeactivate = hasPermission("ADMIN_DEACTIVATE");
  const canAssignRoles = hasPermission("ADMIN_ROLE_ASSIGN");

  const {
    data: account,
    isPending,
    isError,
    error,
    refetch,
  } = useAdministrator(adminAccountId, canRead);

  const accountMutation = useAdministratorAction();
  const roleMutation = useAdministratorRoleMutation();

  const [actionState, setActionState] = useState<ActionState | null>(null);
  const [operationError, setOperationError] = useState<string | null>(null);
  const [selectedRole, setSelectedRole] =
    useState<AdminRole>("OPERATIONS_ADMIN");

  const isSelf = currentAdministrator.adminAccountId === adminAccountId;

  const isPendingAction = accountMutation.isPending || roleMutation.isPending;

  async function submitAccountAction(reason: string) {
    if (!account || actionState?.type !== "account" || !actionState.action) {
      return;
    }

    setOperationError(null);

    try {
      await accountMutation.mutateAsync({
        adminAccountId,
        action: actionState.action,
        request: { reason },
      });

      setActionState(null);
    } catch (error) {
      setOperationError(getErrorMessage(error));
    }
  }

  async function submitRoleAction(reason: string) {
    if (
      !account ||
      actionState?.type !== "role" ||
      !actionState.operation ||
      !actionState.role
    ) {
      return;
    }

    setOperationError(null);

    try {
      await roleMutation.mutateAsync({
        adminAccountId,
        operation: actionState.operation,
        request: {
          role: actionState.role,
          reason,
        },
      });

      setActionState(null);
    } catch (error) {
      setOperationError(getErrorMessage(error));
    }
  }

  if (!canRead) {
    return (
      <div className="rounded-2xl border border-[#e5eae3] bg-white p-8 text-center">
        <ShieldAlert className="mx-auto h-9 w-9 text-[#a1afa4]" />
        <h1 className="mt-4 text-lg font-semibold text-[#173d32]">
          Access restricted
        </h1>
        <p className="mt-2 text-sm text-[#829087]">
          You do not have permission to view administrator details.
        </p>
      </div>
    );
  }

  if (isPending) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-[#829087]">
        <LoaderCircle className="h-5 w-5 animate-spin text-[#397354]" />
        Loading administrator...
      </div>
    );
  }

  if (isError || !account) {
    return (
      <div className="rounded-2xl border border-[#e7ebe5] bg-white p-8 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-red-400" />
        <h1 className="mt-3 text-lg font-semibold text-[#173d32]">
          Unable to load administrator
        </h1>
        <p className="mt-2 text-sm text-[#829087]">{getErrorMessage(error)}</p>
        <button
          type="button"
          onClick={() => void refetch()}
          className="mt-5 rounded-lg bg-[#173d32] px-4 py-2 text-sm font-semibold text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  const assignableRoles = AVAILABLE_ROLES.filter(
    (role) => !account.roles.includes(role),
  );

  const canReinstate = canSuspend && account.status === "SUSPENDED" && !isSelf;

  const canSuspendAccount =
    canSuspend && account.status === "ACTIVE" && !isSelf;

  const canDeactivateAccount =
    canDeactivate &&
    account.status !== "DEACTIVATED" &&
    account.status !== "INVITED" &&
    !isSelf;

  return (
    <div className="mx-auto w-full max-w-[1200px] space-y-6 pb-10">
      <div>
        <Link
          href="/administrators"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#718078] transition hover:text-[#245640]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to administrators
        </Link>

        <div className="mt-5">
          <p className="text-xs font-semibold uppercase tracking-[0.15em] text-[#829589]">
            Access management
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#173d32]">
            Administrator details
          </h1>
          <p className="mt-1 text-sm text-[#829087]">
            Review account information, roles and access status.
          </p>
        </div>
      </div>

      {operationError && (
        <div className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <p>{operationError}</p>
          <button
            type="button"
            onClick={() => setOperationError(null)}
            className="ml-auto text-xs font-semibold"
          >
            Dismiss
          </button>
        </div>
      )}

      <AdministratorProfile administrator={account} />

      <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <section className="rounded-2xl border border-[#e7ebe5] bg-white p-6">
          <div className="flex items-center gap-2">
            <UserRound className="h-4 w-4 text-[#78947e]" />
            <h2 className="text-sm font-semibold text-[#294638]">
              Account information
            </h2>
          </div>

          <div className="mt-6 grid gap-x-8 gap-y-6 sm:grid-cols-2">
            <DetailField
              label="Administrator ID"
              value={account.adminAccountId}
            />
            <DetailField
              label="Authentication user ID"
              value={account.authUserId}
            />
            <DetailField label="Email address" value={account.email} />
            <DetailField
              label="Account status"
              value={formatStatus(account.status)}
            />
            <DetailField label="Invited by" value={account.invitedBy ?? "—"} />
            <DetailField
              label="Created"
              value={formatDate(account.createdAt)}
            />
            <DetailField
              label="Last updated"
              value={formatDate(account.updatedAt)}
            />
            <DetailField
              label="Activated"
              value={formatDate(account.activatedAt)}
            />
            <DetailField
              label="Suspended"
              value={formatDate(account.suspendedAt)}
            />
            <DetailField
              label="Deactivated"
              value={formatDate(account.deactivatedAt)}
            />
          </div>
        </section>

        <section className="rounded-2xl border border-[#e7ebe5] bg-white p-6">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[#78947e]" />
            <h2 className="text-sm font-semibold text-[#294638]">
              Role management
            </h2>
          </div>

          <p className="mt-2 text-xs leading-5 text-[#89958d]">
            Roles determine the permissions available to this administrator.
            Changes are recorded by the Admin Service.
          </p>

          <div className="mt-5 space-y-2">
            {account.roles.map((role) => (
              <div
                key={role}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#e8ece6] bg-[#fafbf9] px-3 py-3"
              >
                <div className="min-w-0">
                  <p className="text-sm font-medium text-[#40574a]">
                    {ROLE_LABELS[role]}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#9aa59d]">{role}</p>
                </div>

                {canAssignRoles && !isSelf && role !== "SUPER_ADMIN" && (
                  <button
                    type="button"
                    disabled={isPendingAction}
                    onClick={() =>
                      setActionState({
                        type: "role",
                        operation: "remove",
                        role,
                      })
                    }
                    className="shrink-0 rounded-lg border border-[#eadfdf] px-3 py-1.5 text-[11px] font-semibold text-[#a35e5e] transition hover:bg-red-50 disabled:opacity-50"
                  >
                    Remove
                  </button>
                )}
              </div>
            ))}
          </div>

          {canAssignRoles && !isSelf && assignableRoles.length > 0 && (
            <div className="mt-5 border-t border-[#edf0eb] pt-5">
              <label
                htmlFor="new-admin-role"
                className="mb-2 block text-xs font-semibold text-[#40574a]"
              >
                Assign another role
              </label>

              <div className="flex gap-2">
                <select
                  id="new-admin-role"
                  value={selectedRole}
                  onChange={(event) =>
                    setSelectedRole(event.target.value as AdminRole)
                  }
                  className="h-10 min-w-0 flex-1 rounded-lg border border-[#e3e9e1] bg-white px-3 text-xs text-[#52675a] outline-none focus:border-[#82a88e]"
                >
                  {assignableRoles.map((role) => (
                    <option key={role} value={role}>
                      {ROLE_LABELS[role]}
                    </option>
                  ))}
                </select>

                <button
                  type="button"
                  disabled={isPendingAction}
                  onClick={() =>
                    setActionState({
                      type: "role",
                      operation: "assign",
                      role: selectedRole,
                    })
                  }
                  className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[#173d32] px-3 text-xs font-semibold text-white hover:bg-[#245640] disabled:opacity-50"
                >
                  <Check className="h-3.5 w-3.5" />
                  Assign
                </button>
              </div>
            </div>
          )}

          {isSelf && (
            <p className="mt-4 rounded-lg bg-[#f8faf7] p-3 text-xs leading-5 text-[#829087]">
              You cannot change your own administrator roles from this screen.
            </p>
          )}
        </section>
      </div>

      <section className="rounded-2xl border border-[#e7ebe5] bg-white p-6">
        <div className="flex items-center gap-2">
          <UserX className="h-4 w-4 text-[#78947e]" />
          <h2 className="text-sm font-semibold text-[#294638]">
            Account lifecycle
          </h2>
        </div>

        <p className="mt-2 text-xs leading-5 text-[#89958d]">
          These actions affect the administrator&apos;s ability to access
          Provia. Each action requires a reason and is audited.
        </p>

        <div className="mt-5 flex flex-wrap gap-3">
          {canSuspendAccount && (
            <button
              type="button"
              disabled={isPendingAction}
              onClick={() =>
                setActionState({
                  type: "account",
                  action: "suspend",
                })
              }
              className="h-10 rounded-lg border border-orange-200 px-4 text-xs font-semibold text-orange-700 transition hover:bg-orange-50 disabled:opacity-50"
            >
              Suspend account
            </button>
          )}

          {canReinstate && (
            <button
              type="button"
              disabled={isPendingAction}
              onClick={() =>
                setActionState({
                  type: "account",
                  action: "reinstate",
                })
              }
              className="h-10 rounded-lg bg-[#173d32] px-4 text-xs font-semibold text-white transition hover:bg-[#245640] disabled:opacity-50"
            >
              Reinstate account
            </button>
          )}

          {canDeactivateAccount && (
            <button
              type="button"
              disabled={isPendingAction}
              onClick={() =>
                setActionState({
                  type: "account",
                  action: "deactivate",
                })
              }
              className="h-10 rounded-lg border border-red-200 px-4 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
            >
              Deactivate account
            </button>
          )}

          {!canSuspendAccount && !canReinstate && !canDeactivateAccount && (
            <p className="text-xs text-[#929d95]">
              No account lifecycle actions are currently available for this
              account with your permissions.
            </p>
          )}
        </div>

        {isSelf && (
          <p className="mt-4 text-xs text-[#929d95]">
            Lifecycle actions are disabled for your own administrator account.
          </p>
        )}
      </section>

      {actionState?.type === "account" && actionState.action && (
        <ReasonDialog
          title={
            actionState.action === "suspend"
              ? "Suspend administrator"
              : actionState.action === "reinstate"
                ? "Reinstate administrator"
                : "Deactivate administrator"
          }
          description={
            actionState.action === "suspend"
              ? "This administrator will lose access to the administration workspace."
              : actionState.action === "reinstate"
                ? "This will restore the suspended administrator's account access."
                : "This will deactivate the administrator account. This action should only be used when access should be permanently withdrawn."
          }
          submitLabel={
            actionState.action === "suspend"
              ? "Suspend account"
              : actionState.action === "reinstate"
                ? "Reinstate account"
                : "Deactivate account"
          }
          pending={accountMutation.isPending}
          onClose={() => setActionState(null)}
          onSubmit={submitAccountAction}
        />
      )}

      {actionState?.type === "role" &&
        actionState.operation &&
        actionState.role && (
          <ReasonDialog
            title={
              actionState.operation === "assign"
                ? "Assign administrator role"
                : "Remove administrator role"
            }
            description={`${actionState.operation === "assign" ? "Assign" : "Remove"} the ${ROLE_LABELS[actionState.role]} role ${actionState.operation === "assign" ? "to" : "from"} ${account.fullName}.`}
            submitLabel={
              actionState.operation === "assign" ? "Assign role" : "Remove role"
            }
            pending={roleMutation.isPending}
            onClose={() => setActionState(null)}
            onSubmit={submitRoleAction}
          />
        )}
    </div>
  );
}
