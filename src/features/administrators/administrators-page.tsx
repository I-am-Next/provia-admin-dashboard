"use client";

import { useMemo, useState, type FormEvent } from "react";

import {
  AlertCircle,
  ArrowRight,
  Ban,
  LoaderCircle,
  MailPlus,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Users,
  X,
} from "lucide-react";

import type {
  AdminAccount,
  AdminAccountStatus,
  AdminInvitation,
  AdminRole,
} from "@/api/types/administrator.types";

import {
  useAdministrators,
  useCreateAdminInvitation,
  useResendAdminInvitation,
  useRevokeAdminInvitation,
} from "@/features/administrators/hooks/use-administrators";

import { useAdminSession } from "@/features/auth/providers/admin-session-provider";
import Link from "next/link";

const INVITABLE_ROLES: {
  value: Exclude<AdminRole, "SUPER_ADMIN">;
  label: string;
  description: string;
}[] = [
  {
    value: "OPERATIONS_ADMIN",
    label: "Operations administrator",
    description: "General platform operations and administration.",
  },
  {
    value: "VERIFICATION_ADMIN",
    label: "Verification administrator",
    description: "Provider identity and skill verification.",
  },
  {
    value: "FINANCE_ADMIN",
    label: "Finance administrator",
    description: "Financial operations and payment oversight.",
  },
  {
    value: "SUPPORT_ADMIN",
    label: "Support administrator",
    description: "Customer, provider and support case assistance.",
  },
  {
    value: "CONTENT_MODERATOR",
    label: "Content moderator",
    description: "Media moderation and content review.",
  },
  {
    value: "CATALOG_ADMIN",
    label: "Catalogue administrator",
    description: "Categories, services and skills management.",
  },
  {
    value: "ANALYST",
    label: "Analyst",
    description: "Platform reporting and operational insights.",
  },
];

const STATUS_STYLES: Record<AdminAccountStatus, string> = {
  INVITED: "bg-blue-50 text-blue-700",
  PENDING_ACTIVATION: "bg-amber-50 text-amber-700",
  ACTIVE: "bg-emerald-50 text-emerald-700",
  SUSPENDED: "bg-orange-50 text-orange-700",
  DEACTIVATED: "bg-slate-100 text-slate-600",
};

function formatStatus(status: AdminAccountStatus) {
  return status
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatRole(role: AdminRole) {
  return role
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;
  return "Something went wrong. Please try again.";
}

interface InvitationFormProps {
  onClose: () => void;
  onSuccess: (invitation: AdminInvitation) => void;
}

function InvitationForm({ onClose, onSuccess }: InvitationFormProps) {
  const invitationMutation = useCreateAdminInvitation();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [roles, setRoles] = useState<AdminRole[]>(["OPERATIONS_ADMIN"]);
  const [validationError, setValidationError] = useState<string | null>(null);

  function toggleRole(role: AdminRole) {
    setRoles((current) =>
      current.includes(role)
        ? current.filter((item) => item !== role)
        : [...current, role],
    );
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError(null);

    const normalizedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedName) {
      setValidationError("Enter the administrator's full name.");
      return;
    }

    if (
      !normalizedEmail ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      setValidationError("Enter a valid email address.");
      return;
    }

    if (roles.length === 0) {
      setValidationError("Select at least one administrative role.");
      return;
    }

    try {
      const invitation = await invitationMutation.mutateAsync({
        fullName: normalizedName,
        email: normalizedEmail,
        roles,
      });

      onSuccess(invitation);
      onClose();
    } catch {
      // The mutation error is displayed below.
    }
  }

  const mutationError = invitationMutation.error
    ? getErrorMessage(invitationMutation.error)
    : null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#081b15]/55 px-4 py-6 backdrop-blur-sm"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="invitation-title"
        className="flex max-h-[90vh] w-full max-w-xl flex-col overflow-hidden rounded-2xl border border-[#e5e9e3] bg-white shadow-2xl"
      >
        <div className="flex items-start justify-between border-b border-[#edf0eb] px-6 py-5">
          <div>
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#e8f0e9] text-[#173d32]">
              <MailPlus className="h-5 w-5" />
            </div>

            <h2
              id="invitation-title"
              className="mt-4 text-lg font-semibold text-[#173d32]"
            >
              Invite an administrator
            </h2>

            <p className="mt-1 text-sm text-[#829087]">
              Send an invitation to join the Provia administration team.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close invitation form"
            className="rounded-lg p-2 text-[#829087] transition hover:bg-[#f2f4f0] hover:text-[#173d32]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto">
          <div className="space-y-5 px-6 py-5">
            <div>
              <label
                htmlFor="administrator-name"
                className="mb-2 block text-xs font-semibold text-[#40574a]"
              >
                Full name
              </label>

              <input
                id="administrator-name"
                value={fullName}
                onChange={(event) => setFullName(event.target.value)}
                maxLength={150}
                required
                placeholder="Enter full name"
                className="h-11 w-full rounded-lg border border-[#dfe6de] bg-white px-3.5 text-sm text-[#173d32] outline-none transition placeholder:text-[#a5afa8] focus:border-[#6c9c7c] focus:ring-2 focus:ring-[#6c9c7c]/15"
              />
            </div>

            <div>
              <label
                htmlFor="administrator-email"
                className="mb-2 block text-xs font-semibold text-[#40574a]"
              >
                Email address
              </label>

              <input
                id="administrator-email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                maxLength={254}
                required
                placeholder="name@example.com"
                className="h-11 w-full rounded-lg border border-[#dfe6de] bg-white px-3.5 text-sm text-[#173d32] outline-none transition placeholder:text-[#a5afa8] focus:border-[#6c9c7c] focus:ring-2 focus:ring-[#6c9c7c]/15"
              />
            </div>

            <div>
              <div className="mb-3">
                <p className="text-xs font-semibold text-[#40574a]">
                  Administrative roles
                </p>
                <p className="mt-1 text-xs text-[#929d95]">
                  Select one or more roles. Each role determines the
                  administrator&apos;s permissions.
                </p>
              </div>

              <div className="space-y-2">
                {INVITABLE_ROLES.map((role) => {
                  const selected = roles.includes(role.value);

                  return (
                    <label
                      key={role.value}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${
                        selected
                          ? "border-[#8aaf96] bg-[#f3f8f3]"
                          : "border-[#e8ece6] bg-white hover:bg-[#fafbf9]"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={selected}
                        onChange={() => toggleRole(role.value)}
                        className="mt-0.5 h-4 w-4 accent-[#245640]"
                      />

                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-[#294638]">
                          {role.label}
                        </span>
                        <span className="mt-0.5 block text-xs leading-5 text-[#89958d]">
                          {role.description}
                        </span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            <div className="rounded-xl border border-[#e8ece6] bg-[#f8faf7] p-3.5">
              <p className="text-xs leading-5 text-[#74847a]">
                <strong className="font-semibold text-[#40574a]">
                  Role security:
                </strong>{" "}
                SUPER_ADMIN cannot be assigned through an ordinary invitation.
                The backend enforces this restriction.
              </p>
            </div>

            {(validationError || mutationError) && (
              <div className="flex items-start gap-2 rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{validationError ?? mutationError}</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-[#edf0eb] bg-[#fcfdfb] px-6 py-4">
            <button
              type="button"
              onClick={onClose}
              disabled={invitationMutation.isPending}
              className="h-10 rounded-lg px-4 text-sm font-medium text-[#718078] transition hover:bg-[#f0f3ef] disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={invitationMutation.isPending}
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#173d32] px-5 text-sm font-semibold text-white transition hover:bg-[#245640] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {invitationMutation.isPending ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Creating invitation...
                </>
              ) : (
                <>
                  <MailPlus className="h-4 w-4" />
                  Send invitation
                </>
              )}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

function formatDateTime(value: string | null | undefined) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function InvitationLifecyclePanel({
  invitation,
  onUpdate,
  onDismiss,
}: {
  invitation: AdminInvitation;
  onUpdate: (invitation: AdminInvitation) => void;
  onDismiss: () => void;
}) {
  const resendMutation = useResendAdminInvitation();
  const revokeMutation = useRevokeAdminInvitation();

  const [actionError, setActionError] = useState<string | null>(null);
  const [actionMessage, setActionMessage] = useState<string | null>(null);
  const [confirmRevoke, setConfirmRevoke] = useState(false);

  const isPending = invitation.status === "PENDING";
  const isExpired = invitation.status === "EXPIRED";

  const expiryTime = Date.parse(invitation.expiresAt);

  const hasExpiredByTime =
    Number.isFinite(expiryTime) && expiryTime <= Date.now();

  const canResend = isExpired || (isPending && hasExpiredByTime);

  const canRevoke = isPending;

  async function handleResend() {
    setActionError(null);
    setActionMessage(null);

    try {
      const updatedInvitation = await resendMutation.mutateAsync(
        invitation.invitationId,
      );

      onUpdate(updatedInvitation);
      setActionMessage("The invitation resend request was successful.");
    } catch (error) {
      setActionError(getErrorMessage(error));
    }
  }

  async function handleRevoke() {
    setActionError(null);
    setActionMessage(null);

    try {
      const updatedInvitation = await revokeMutation.mutateAsync(
        invitation.invitationId,
      );

      onUpdate(updatedInvitation);
      setConfirmRevoke(false);
      setActionMessage("The invitation has been revoked.");
    } catch (error) {
      setActionError(getErrorMessage(error));
    }
  }

  const statusPresentation: Record<
    AdminInvitation["status"],
    { label: string; description: string; className: string }
  > = {
    PENDING: {
      label: "Pending",
      description: hasExpiredByTime
        ? "The expiry time has passed. You can resend this invitation."
        : "The invitation is awaiting acceptance. You can revoke it, but resending is available only after expiry.",
      className: "bg-blue-50 text-blue-700",
    },
    ACCEPTED: {
      label: "Accepted",
      description:
        "This invitation has been accepted. No further invitation actions are available.",
      className: "bg-emerald-50 text-emerald-700",
    },
    EXPIRED: {
      label: "Expired",
      description:
        "The invitation has expired. You can try resending it if the backend permits it.",
      className: "bg-amber-50 text-amber-700",
    },
    REVOKED: {
      label: "Revoked",
      description:
        "This invitation has been revoked and can no longer be accepted.",
      className: "bg-slate-100 text-slate-600",
    },
  };

  const presentation = statusPresentation[invitation.status];
  const actionPending = resendMutation.isPending || revokeMutation.isPending;

  return (
    <section className="overflow-hidden rounded-2xl border border-[#dfe9df] bg-white shadow-[0_2px_12px_rgba(22,48,35,0.035)]">
      <div className="flex flex-col gap-3 border-b border-[#edf0eb] bg-[#f7faf6] px-5 py-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e5efe6] text-[#245640]">
            <MailPlus className="h-5 w-5" />
          </div>

          <div>
            <p className="text-sm font-semibold text-[#294638]">
              Invitation created
            </p>
            <p className="mt-1 text-xs text-[#829087]">
              {invitation.fullName} · {invitation.email}
            </p>
          </div>
        </div>

        <span
          className={`inline-flex w-fit items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${presentation.className}`}
        >
          {presentation.label}
        </span>
      </div>

      <div className="space-y-4 p-5">
        <p className="text-xs leading-5 text-[#718078]">
          {presentation.description}
        </p>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#98a49b]">
              Invitation ID
            </p>
            <p className="mt-1 break-all font-mono text-xs text-[#40574a]">
              {invitation.invitationId}
            </p>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#98a49b]">
              Expires
            </p>
            <p className="mt-1 text-xs font-medium text-[#40574a]">
              {formatDateTime(invitation.expiresAt)}
            </p>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#98a49b]">
              Created
            </p>
            <p className="mt-1 text-xs text-[#718078]">
              {formatDateTime(invitation.createdAt)}
            </p>
          </div>

          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-[#98a49b]">
              Assigned roles
            </p>
            <div className="mt-1 flex flex-wrap gap-1">
              {invitation.roles.map((role) => (
                <span
                  key={role}
                  className="rounded-md border border-[#e5ebe4] bg-[#f7f9f6] px-2 py-1 text-[10px] font-medium text-[#5d7063]"
                >
                  {formatRole(role)}
                </span>
              ))}
            </div>
          </div>
        </div>

        {actionMessage && (
          <div className="rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2 text-xs text-emerald-800">
            {actionMessage}
          </div>
        )}

        {actionError && (
          <div className="flex items-start gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2 text-xs text-red-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {confirmRevoke && canRevoke && (
          <div className="rounded-xl border border-red-100 bg-red-50 p-3">
            <p className="text-xs font-semibold text-red-800">
              Revoke this invitation?
            </p>
            <p className="mt-1 text-xs leading-5 text-red-700">
              The recipient will no longer be able to accept this invitation.
            </p>

            <div className="mt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmRevoke(false)}
                disabled={actionPending}
                className="rounded-lg px-3 py-2 text-xs font-medium text-[#718078] hover:bg-white disabled:opacity-50"
              >
                Keep invitation
              </button>

              <button
                type="button"
                onClick={() => void handleRevoke()}
                disabled={actionPending}
                className="rounded-lg bg-red-700 px-3 py-2 text-xs font-semibold text-white hover:bg-red-800 disabled:opacity-50"
              >
                {revokeMutation.isPending ? "Revoking..." : "Confirm revoke"}
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#edf0eb] pt-4">
          <button
            type="button"
            onClick={onDismiss}
            className="text-xs font-medium text-[#829087] transition hover:text-[#294638]"
          >
            Dismiss
          </button>

          <div className="flex flex-wrap gap-2">
            {canRevoke && !confirmRevoke && (
              <button
                type="button"
                onClick={() => setConfirmRevoke(true)}
                disabled={actionPending}
                className="inline-flex h-9 items-center gap-2 rounded-lg border border-red-200 px-3 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:opacity-50"
              >
                <Ban className="h-3.5 w-3.5" />
                Revoke
              </button>
            )}

            {canResend && (
              <button
                type="button"
                onClick={() => void handleResend()}
                disabled={actionPending}
                className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#173d32] px-3.5 text-xs font-semibold text-white transition hover:bg-[#245640] disabled:opacity-50"
              >
                {resendMutation.isPending ? (
                  <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                {resendMutation.isPending
                  ? "Resending..."
                  : "Resend invitation"}
              </button>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function StatusBadge({ status }: { status: AdminAccountStatus }) {
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${STATUS_STYLES[status]}`}
    >
      {formatStatus(status)}
    </span>
  );
}

function AdministratorRow({ administrator }: { administrator: AdminAccount }) {
  const initials = administrator.fullName
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <tr className="border-b border-[#edf0eb] last:border-0 hover:bg-[#fafcf9]">
      <td className="px-5 py-4">
        <div className="flex min-w-[220px] items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e5eee6] text-xs font-bold text-[#245640]">
            {initials || "AD"}
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-[#294638]">
              {administrator.fullName}
            </p>
            <p className="mt-0.5 truncate text-xs text-[#8a968e]">
              {administrator.email}
            </p>
          </div>
        </div>
      </td>

      <td className="px-5 py-4">
        <div className="flex max-w-[300px] flex-wrap gap-1.5">
          {administrator.roles.map((role) => (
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
        <StatusBadge status={administrator.status} />
      </td>

      <td className="whitespace-nowrap px-5 py-4 text-xs text-[#7e8d83]">
        {formatDate(administrator.createdAt)}
      </td>

      <td className="px-5 py-4 text-right">
        <Link
          href={`/administrators/${administrator.adminAccountId}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#52745d] transition hover:text-[#173d32]"
        >
          View details
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </td>
    </tr>
  );
}

export function AdministratorsPage() {
  const { hasPermission } = useAdminSession();

  const canRead = hasPermission("ADMIN_READ");
  const canInvite = hasPermission("ADMIN_INVITE");

  const { data, isPending, isError, error, refetch, isFetching } =
    useAdministrators(canRead);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [showInvitationForm, setShowInvitationForm] = useState(false);
  const [createdInvitation, setCreatedInvitation] =
    useState<AdminInvitation | null>(null);

  const administrators = data ?? [];

  const filteredAdministrators = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    return administrators.filter((administrator) => {
      const matchesSearch =
        !normalizedSearch ||
        administrator.fullName.toLowerCase().includes(normalizedSearch) ||
        administrator.email.toLowerCase().includes(normalizedSearch);

      const matchesStatus =
        statusFilter === "ALL" || administrator.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [administrators, search, statusFilter]);

  const activeCount = administrators.filter(
    (administrator) => administrator.status === "ACTIVE",
  ).length;

  const pendingCount = administrators.filter((administrator) =>
    ["INVITED", "PENDING_ACTIVATION"].includes(administrator.status),
  ).length;

  if (!canRead) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="max-w-md rounded-2xl border border-[#e5eae3] bg-white p-8 text-center shadow-sm">
          <ShieldCheck className="mx-auto h-9 w-9 text-[#a1afa4]" />
          <h1 className="mt-4 text-lg font-semibold text-[#173d32]">
            Access restricted
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#829087]">
            Your administrator account does not have permission to view the
            administrator directory.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[1500px] space-y-7 pb-10">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#829589]">
            <Users className="h-4 w-4" />
            Access management
          </div>

          <h1 className="text-2xl font-semibold tracking-tight text-[#173d32] sm:text-[28px]">
            Administrators
          </h1>

          <p className="mt-2 max-w-xl text-sm leading-6 text-[#829087]">
            Manage administrator accounts, access roles and invitations across
            the Provia platform.
          </p>
        </div>

        {canInvite && (
          <button
            type="button"
            onClick={() => {
              setCreatedInvitation(null);
              setShowInvitationForm(true);
            }}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#173d32] px-5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#245640]"
          >
            <Plus className="h-4 w-4" />
            Invite administrator
          </button>
        )}
      </div>

      {createdInvitation && (
        <InvitationLifecyclePanel
          invitation={createdInvitation}
          onUpdate={setCreatedInvitation}
          onDismiss={() => setCreatedInvitation(null)}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-[#e7ebe5] bg-white p-5 shadow-[0_2px_12px_rgba(22,48,35,0.025)]">
          <p className="text-xs font-medium text-[#8a978e]">
            Total administrators
          </p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-[#173d32]">
            {isPending ? "—" : administrators.length}
          </p>
          <p className="mt-1 text-xs text-[#9aa59d]">
            Registered admin accounts
          </p>
        </div>

        <div className="rounded-2xl border border-[#e7ebe5] bg-white p-5 shadow-[0_2px_12px_rgba(22,48,35,0.025)]">
          <p className="text-xs font-medium text-[#8a978e]">
            Active administrators
          </p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-[#246344]">
            {isPending ? "—" : activeCount}
          </p>
          <p className="mt-1 text-xs text-[#9aa59d]">
            Currently active accounts
          </p>
        </div>

        <div className="rounded-2xl border border-[#e7ebe5] bg-white p-5 shadow-[0_2px_12px_rgba(22,48,35,0.025)]">
          <p className="text-xs font-medium text-[#8a978e]">
            Awaiting activation
          </p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-[#a16c25]">
            {isPending ? "—" : pendingCount}
          </p>
          <p className="mt-1 text-xs text-[#9aa59d]">
            Invited or pending activation
          </p>
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-[#e7ebe5] bg-white shadow-[0_2px_12px_rgba(22,48,35,0.025)]">
        <div className="flex flex-col gap-4 border-b border-[#edf0eb] p-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-sm font-semibold text-[#294638]">
              Administrator directory
            </h2>
            <p className="mt-1 text-xs text-[#94a097]">
              {administrators.length} administrator
              {administrators.length === 1 ? "" : "s"} found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative min-w-0 sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9aa69d]" />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search name or email"
                aria-label="Search administrators"
                className="h-10 w-full rounded-lg border border-[#e3e9e1] bg-[#fcfdfb] pl-9 pr-3 text-xs text-[#294638] outline-none transition placeholder:text-[#a5afa8] focus:border-[#82a88e]"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              aria-label="Filter administrators by status"
              className="h-10 rounded-lg border border-[#e3e9e1] bg-[#fcfdfb] px-3 text-xs text-[#52675a] outline-none focus:border-[#82a88e]"
            >
              <option value="ALL">All statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INVITED">Invited</option>
              <option value="PENDING_ACTIVATION">Pending activation</option>
              <option value="SUSPENDED">Suspended</option>
              <option value="DEACTIVATED">Deactivated</option>
            </select>
          </div>
        </div>

        {isPending ? (
          <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-[#829087]">
            <LoaderCircle className="h-5 w-5 animate-spin text-[#397354]" />
            Loading administrators...
          </div>
        ) : isError ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <AlertCircle className="h-8 w-8 text-red-400" />
            <p className="mt-3 text-sm font-semibold text-[#294638]">
              Unable to load administrators
            </p>
            <p className="mt-1 max-w-md text-xs leading-5 text-[#89958d]">
              {getErrorMessage(error)}
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="mt-4 rounded-lg bg-[#173d32] px-4 py-2 text-xs font-semibold text-white disabled:opacity-50"
            >
              {isFetching ? "Retrying..." : "Try again"}
            </button>
          </div>
        ) : filteredAdministrators.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-6 text-center">
            <Users className="h-9 w-9 text-[#b0bcb2]" />
            <p className="mt-3 text-sm font-semibold text-[#294638]">
              No administrators found
            </p>
            <p className="mt-1 max-w-sm text-xs leading-5 text-[#89958d]">
              {search || statusFilter !== "ALL"
                ? "Try changing your search or status filter."
                : "Administrator accounts will appear here as they are created."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] border-collapse text-left">
              <thead>
                <tr className="bg-[#fafbf9]">
                  <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#96a198]">
                    Administrator
                  </th>
                  <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#96a198]">
                    Roles
                  </th>
                  <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#96a198]">
                    Status
                  </th>
                  <th className="px-5 py-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#96a198]">
                    Created
                  </th>
                  <th className="px-5 py-3 text-right text-[10px] font-bold uppercase tracking-[0.12em] text-[#96a198]">
                    Details
                  </th>
                </tr>
              </thead>

              <tbody>
                {filteredAdministrators.map((administrator) => (
                  <AdministratorRow
                    key={administrator.adminAccountId}
                    administrator={administrator}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="flex items-start gap-3 rounded-xl border border-[#e7ebe5] bg-[#f8faf7] p-4">
        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#6e9478]" />
        <p className="text-xs leading-5 text-[#829087]">
          Administrator accounts, invitations, roles and account lifecycle
          actions are managed by Admin Service. All administrative actions are
          subject to backend permission checks and audit recording.
        </p>
      </div>

      {showInvitationForm && (
        <InvitationForm
          onClose={() => setShowInvitationForm(false)}
          onSuccess={setCreatedInvitation}
        />
      )}
    </div>
  );
}
