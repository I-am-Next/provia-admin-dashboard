"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";

import {
  AlertCircle,
  ArrowLeft,
  FileText,
  Image as ImageIcon,
  LoaderCircle,
  Mail,
  Phone,
  RefreshCw,
  ShieldCheck,
  Star,
  X,
} from "lucide-react";

import type {
  AdminProvider,
  ProviderVerificationHistory,
} from "@/api/types/provider.types";

import { useAdminSession } from "@/features/auth/providers/admin-session-provider";

import {
  useProviderAccountHistory,
  useProviderDetails,
  useProviderVerificationHistory,
  useReactivateProvider,
  useSuspendProvider,
} from "@/features/providers/hooks/use-provider-details";

function formatDate(value: string | null | undefined) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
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

function formatLabel(value: string | null | undefined) {
  if (!value) return "Not available";

  return value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function getErrorMessage(error: unknown) {
  if (error instanceof Error) return error.message;

  return "Something went wrong. Please try again.";
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="overflow-hidden rounded-2xl border border-[#e7ebe5] bg-white shadow-[0_2px_12px_rgba(22,48,35,0.025)]">
      <div className="border-b border-[#edf0eb] px-5 py-4">
        <h2 className="text-sm font-semibold text-[#294638]">{title}</h2>
        {description && (
          <p className="mt-1 text-xs text-[#8c9990]">{description}</p>
        )}
      </div>
      <div className="p-5">{children}</div>
    </section>
  );
}

function DetailItem({
  label,
  value,
}: {
  label: string;
  value: React.ReactNode;
}) {
  return (
    <div className="min-w-0">
      <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#9aa69d]">
        {label}
      </p>
      <div className="mt-1.5 break-words text-sm font-medium text-[#40574a]">
        {value || "—"}
      </div>
    </div>
  );
}

function StatusPill({
  active,
  activeLabel,
  inactiveLabel,
}: {
  active: boolean;
  activeLabel: string;
  inactiveLabel: string;
}) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1.5 text-xs font-semibold ${
        active ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"
      }`}
    >
      {active ? activeLabel : inactiveLabel}
    </span>
  );
}

function ProviderPhoto({ provider }: { provider: AdminProvider }) {
  const mediaId =
    provider.providerType === "BUSINESS"
      ? provider.businessLogoMediaId || provider.profilePhotoMediaId
      : provider.profilePhotoMediaId;

  const name = getProviderName(provider);
  const initials = name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-[#e5ebe4] bg-[#e8f0e9] text-xl font-bold text-[#245640]">
      {mediaId ? (
        // The BFF retrieves content through the authenticated API Gateway.
        // Media Service remains responsible for enforcing PUBLIC visibility.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={`/api/admin/media/${mediaId}/content`}
          alt={`${name} profile`}
          className="h-full w-full object-cover"
        />
      ) : (
        initials || <ImageIcon className="h-7 w-7 text-[#91a696]" />
      )}
    </div>
  );
}

function HistoryEmpty({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-[#e3e9e1] px-4 py-7 text-center text-xs text-[#929e95]">
      {children}
    </div>
  );
}

function VerificationDocument({
  verification,
  documentType,
  label,
  canView,
}: {
  verification: ProviderVerificationHistory;
  documentType: "IDENTITY" | "PROOF_OF_ADDRESS";
  label: string;
  canView: boolean;
}) {
  const mediaId =
    documentType === "IDENTITY"
      ? verification.identityDocumentMediaId
      : verification.proofOfAddressMediaId;

  const [open, setOpen] = useState(false);

  if (!mediaId) {
    return (
      <div className="rounded-xl border border-[#e8ece6] bg-[#fafbf9] p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#63756a]">
          <FileText className="h-4 w-4" />
          {label}
        </div>
        <p className="mt-2 text-xs text-[#9aa69d]">
          No document was supplied for this record.
        </p>
      </div>
    );
  }

  if (!canView) {
    return (
      <div className="rounded-xl border border-[#e8ece6] bg-[#fafbf9] p-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#63756a]">
          <FileText className="h-4 w-4" />
          {label}
        </div>
        <p className="mt-2 text-xs leading-5 text-[#9aa69d]">
          You need the provider verification permission to view this private
          document.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-[#e8ece6] bg-[#fafbf9] p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#63756a]">
          <FileText className="h-4 w-4" />
          {label}
        </div>

        <button
          type="button"
          onClick={() => setOpen((current) => !current)}
          className="text-xs font-semibold text-[#397354] hover:text-[#173d32]"
        >
          {open ? "Close preview" : "View document"}
        </button>
      </div>

      {open && (
        <div className="mt-4 overflow-hidden rounded-lg border border-[#e1e7df] bg-white">
          <iframe
            title={label}
            src={`/api/admin/provider-verifications/${verification.id}/documents/${documentType}`}
            className="h-[520px] w-full"
          />
        </div>
      )}

      <p className="mt-2 text-[11px] text-[#9aa69d]">
        Private verification document. Access is recorded by Admin Service.
      </p>
    </div>
  );
}

function VerificationRecord({
  verification,
  canViewDocuments,
}: {
  verification: ProviderVerificationHistory;
  canViewDocuments: boolean;
}) {
  return (
    <div className="space-y-4 rounded-xl border border-[#e8ece6] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#40574a]">
            Verification submission
          </p>
          <p className="mt-1 text-xs text-[#929e95]">
            Submitted {formatDate(verification.submittedAt)}
          </p>
        </div>

        <span className="rounded-full bg-[#f1f5f0] px-3 py-1 text-[11px] font-semibold text-[#587060]">
          {formatLabel(verification.status)}
        </span>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <DetailItem
          label="Reviewed at"
          value={formatDate(verification.reviewedAt)}
        />
        <DetailItem
          label="Reviewed by"
          value={verification.reviewedBy || "—"}
        />
      </div>

      {verification.reviewNote && (
        <div className="rounded-lg bg-[#fafbf9] p-3">
          <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#9aa69d]">
            Review note
          </p>
          <p className="mt-1.5 whitespace-pre-wrap text-xs leading-5 text-[#63756a]">
            {verification.reviewNote}
          </p>
        </div>
      )}

      <div className="grid gap-3 lg:grid-cols-2">
        <VerificationDocument
          verification={verification}
          documentType="IDENTITY"
          label="Identity document"
          canView={canViewDocuments}
        />
        <VerificationDocument
          verification={verification}
          documentType="PROOF_OF_ADDRESS"
          label="Proof of address"
          canView={canViewDocuments}
        />
      </div>
    </div>
  );
}

function AccountActionPanel({
  provider,
  onClose,
  onSuccess,
}: {
  provider: AdminProvider;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [reason, setReason] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const suspendMutation = useSuspendProvider(provider.providerProfileId);
  const reactivateMutation = useReactivateProvider(provider.providerProfileId);

  const isSuspending = !provider.accountActive;
  const mutation = isSuspending ? reactivateMutation : suspendMutation;
  const actionLabel = isSuspending ? "Reactivate account" : "Suspend account";

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const normalizedReason = reason.trim();

    if (normalizedReason.length < 5 || normalizedReason.length > 1000) {
      setValidationError(
        "The reason must contain between 5 and 1000 characters.",
      );
      return;
    }

    setValidationError(null);

    try {
      if (isSuspending) {
        await reactivateMutation.mutateAsync({ reason: normalizedReason });
      } else {
        await suspendMutation.mutateAsync({ reason: normalizedReason });
      }

      onSuccess();
    } catch {
      // Mutation error is displayed in the panel.
    }
  }

  const mutationError = mutation.error ? getErrorMessage(mutation.error) : null;

  return (
    <div className="rounded-2xl border border-[#e7ebe5] bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[#294638]">
            {actionLabel}
          </h3>
          <p className="mt-1 text-xs leading-5 text-[#829087]">
            {isSuspending
              ? "Suspending this provider disables their account and stops them from accepting bookings."
              : "This reactivates the provider account. Booking availability is not automatically restored."}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close account action"
          className="rounded-lg p-2 text-[#829087] hover:bg-[#f2f4f0]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-4 space-y-3">
        <label
          htmlFor="provider-action-reason"
          className="block text-xs font-semibold text-[#40574a]"
        >
          Reason for this action
        </label>

        <textarea
          id="provider-action-reason"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          minLength={5}
          maxLength={1000}
          rows={4}
          required
          placeholder="Enter the reason for this administrative action..."
          className="w-full resize-y rounded-lg border border-[#dfe6de] bg-[#fcfdfb] px-3 py-2.5 text-sm text-[#40574a] outline-none placeholder:text-[#a5afa8] focus:border-[#82a88e]"
        />

        <div className="flex items-center justify-between text-[11px] text-[#9aa69d]">
          <span>Minimum 5 characters, maximum 1000.</span>
          <span>{reason.length}/1000</span>
        </div>

        {(validationError || mutationError) && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-xs text-red-700">
            {validationError || mutationError}
          </p>
        )}

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={onClose}
            disabled={mutation.isPending}
            className="h-9 rounded-lg border border-[#e2e8e0] px-4 text-xs font-semibold text-[#617267] hover:bg-[#f7f9f6] disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={mutation.isPending}
            className={`inline-flex h-9 items-center gap-2 rounded-lg px-4 text-xs font-semibold text-white disabled:opacity-50 ${
              isSuspending
                ? "bg-red-700 hover:bg-red-800"
                : "bg-[#245640] hover:bg-[#173d32]"
            }`}
          >
            {mutation.isPending && (
              <LoaderCircle className="h-3.5 w-3.5 animate-spin" />
            )}
            {mutation.isPending ? "Processing..." : actionLabel}
          </button>
        </div>
      </form>
    </div>
  );
}

export function ProviderDetailsPage({
  providerProfileId,
}: {
  providerProfileId: string;
}) {
  const { hasPermission } = useAdminSession();

  const canRead = hasPermission("PROVIDER_READ");
  const canSuspend = hasPermission("PROVIDER_SUSPEND");
  const canReinstate = hasPermission("PROVIDER_REINSTATE");
  const canViewDocuments = hasPermission("PROVIDER_VERIFY");

  const [showAccountAction, setShowAccountAction] = useState(false);

  const providerQuery = useProviderDetails(providerProfileId, canRead);
  const accountHistoryQuery = useProviderAccountHistory(
    providerProfileId,
    canRead,
  );
  const verificationHistoryQuery = useProviderVerificationHistory(
    providerProfileId,
    canRead,
  );

  if (!canRead) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="max-w-md rounded-2xl border border-[#e5eae3] bg-white p-8 text-center shadow-sm">
          <ShieldCheck className="mx-auto h-9 w-9 text-[#a1afa4]" />
          <h1 className="mt-4 text-lg font-semibold text-[#173d32]">
            Access restricted
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#829087]">
            Your administrator account does not have permission to view provider
            records.
          </p>
        </div>
      </div>
    );
  }

  if (providerQuery.isPending) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-3 text-sm text-[#829087]">
        <LoaderCircle className="h-5 w-5 animate-spin text-[#397354]" />
        Loading provider profile...
      </div>
    );
  }

  if (providerQuery.isError || !providerQuery.data) {
    return (
      <div className="rounded-2xl border border-red-100 bg-white p-8 text-center">
        <AlertCircle className="mx-auto h-8 w-8 text-red-400" />
        <h1 className="mt-3 text-base font-semibold text-[#294638]">
          Unable to load provider
        </h1>
        <p className="mt-2 text-xs text-[#89958d]">
          {getErrorMessage(providerQuery.error)}
        </p>
        <button
          type="button"
          onClick={() => void providerQuery.refetch()}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-[#173d32] px-4 py-2 text-xs font-semibold text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Try again
        </button>
        <div>
          <Link
            href="/providers"
            className="mt-4 inline-block text-xs font-semibold text-[#52745d]"
          >
            Back to providers
          </Link>
        </div>
      </div>
    );
  }

  const provider = providerQuery.data;
  const name = getProviderName(provider);

  const canManageAccount = provider.accountActive ? canSuspend : canReinstate;

  const verificationRecords = verificationHistoryQuery.data ?? [];

  return (
    <div className="mx-auto w-full max-w-[1450px] space-y-6 pb-10">
      <div>
        <Link
          href="/providers"
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#718078] transition hover:text-[#173d32]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to provider directory
        </Link>

        <div className="mt-4 flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
          <div className="flex items-start gap-4">
            <ProviderPhoto provider={provider} />

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="break-words text-2xl font-semibold tracking-tight text-[#173d32]">
                  {name}
                </h1>
                <span className="rounded-md border border-[#e5ebe4] bg-[#f7f9f6] px-2 py-1 text-[10px] font-semibold text-[#5d7063]">
                  {provider.providerType === "BUSINESS"
                    ? "Business"
                    : "Individual"}
                </span>
              </div>

              <p className="mt-1 text-sm text-[#829087]">
                {provider.category || "No category assigned"}
              </p>

              <div className="mt-3 flex flex-wrap items-center gap-2">
                <StatusPill
                  active={provider.accountActive}
                  activeLabel="Account active"
                  inactiveLabel="Account suspended"
                />
                <StatusPill
                  active={provider.identityVerified}
                  activeLabel="Identity verified"
                  inactiveLabel="Identity not verified"
                />
              </div>
            </div>
          </div>

          {canManageAccount && (
            <button
              type="button"
              onClick={() => setShowAccountAction((current) => !current)}
              className={`inline-flex h-10 shrink-0 items-center justify-center rounded-xl px-4 text-xs font-semibold transition ${
                provider.accountActive
                  ? "border border-red-200 bg-white text-red-700 hover:bg-red-50"
                  : "bg-[#245640] text-white hover:bg-[#173d32]"
              }`}
            >
              {provider.accountActive
                ? "Suspend provider"
                : "Reactivate provider"}
            </button>
          )}
        </div>
      </div>

      {showAccountAction && (
        <AccountActionPanel
          provider={provider}
          onClose={() => setShowAccountAction(false)}
          onSuccess={() => setShowAccountAction(false)}
        />
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#e7ebe5] bg-white p-5">
          <p className="text-xs text-[#8a978e]">Average rating</p>
          <div className="mt-3 flex items-center gap-2">
            <Star className="h-5 w-5 fill-[#d4a64d] text-[#d4a64d]" />
            <span className="text-2xl font-semibold text-[#173d32]">
              {provider.averageRating.toFixed(1)}
            </span>
          </div>
          <p className="mt-1 text-xs text-[#9aa59d]">
            {provider.ratingCount.toLocaleString()} ratings
          </p>
        </div>

        <div className="rounded-2xl border border-[#e7ebe5] bg-white p-5">
          <p className="text-xs text-[#8a978e]">Experience</p>
          <p className="mt-3 text-2xl font-semibold text-[#173d32]">
            {provider.yearsOfExperience ?? "—"}
          </p>
          <p className="mt-1 text-xs text-[#9aa59d]">Years of experience</p>
        </div>

        <div className="rounded-2xl border border-[#e7ebe5] bg-white p-5">
          <p className="text-xs text-[#8a978e]">Booking availability</p>
          <p
            className={`mt-3 text-lg font-semibold ${
              provider.acceptingBookings ? "text-emerald-700" : "text-amber-700"
            }`}
          >
            {provider.acceptingBookings
              ? "Accepting bookings"
              : "Not accepting"}
          </p>
          <p className="mt-1 text-xs text-[#9aa59d]">
            Independent of account activation
          </p>
        </div>

        <div className="rounded-2xl border border-[#e7ebe5] bg-white p-5">
          <p className="text-xs text-[#8a978e]">Joined Provia</p>
          <p className="mt-3 text-lg font-semibold text-[#173d32]">
            {formatDate(provider.createdAt)}
          </p>
          <p className="mt-1 text-xs text-[#9aa59d]">Provider registration</p>
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
        <div className="space-y-6">
          <Section
            title="Provider information"
            description="Profile information registered with Provia."
          >
            <div className="grid gap-x-6 gap-y-6 sm:grid-cols-2">
              <DetailItem
                label="Display name"
                value={provider.displayName || "—"}
              />
              <DetailItem
                label="Provider type"
                value={formatLabel(provider.providerType)}
              />
              <DetailItem
                label="First name"
                value={provider.firstName || "—"}
              />
              <DetailItem label="Last name" value={provider.lastName || "—"} />
              <DetailItem
                label="Business name"
                value={provider.businessName || "—"}
              />
              <DetailItem label="Category" value={provider.category || "—"} />
              <DetailItem
                label="Years of experience"
                value={provider.yearsOfExperience ?? "—"}
              />
              <DetailItem label="Auth user ID" value={provider.authUserId} />
            </div>

            <div className="mt-6 border-t border-[#edf0eb] pt-5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.1em] text-[#9aa69d]">
                Description
              </p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[#63756a]">
                {provider.description || "No provider description supplied."}
              </p>
            </div>
          </Section>

          <Section
            title="Contact information"
            description="Contact details recorded on the provider profile."
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <DetailItem
                label="Email address"
                value={
                  provider.email ? (
                    <a
                      href={`mailto:${provider.email}`}
                      className="inline-flex items-center gap-2 text-[#397354] hover:underline"
                    >
                      <Mail className="h-3.5 w-3.5" />
                      {provider.email}
                    </a>
                  ) : (
                    "—"
                  )
                }
              />
              <DetailItem
                label="Phone number"
                value={
                  provider.phone ? (
                    <a
                      href={`tel:${provider.phone}`}
                      className="inline-flex items-center gap-2 text-[#397354] hover:underline"
                    >
                      <Phone className="h-3.5 w-3.5" />
                      {provider.phone}
                    </a>
                  ) : (
                    "—"
                  )
                }
              />
            </div>
          </Section>
        </div>

        <div className="space-y-6">
          <Section
            title="Account overview"
            description="Account activation and booking availability are separate controls."
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-[#829087]">Account status</span>
                <StatusPill
                  active={provider.accountActive}
                  activeLabel="Active"
                  inactiveLabel="Suspended"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-[#829087]">
                  Booking availability
                </span>
                <StatusPill
                  active={provider.acceptingBookings}
                  activeLabel="Accepting bookings"
                  inactiveLabel="Unavailable"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-xs text-[#829087]">
                  Identity verification
                </span>
                <StatusPill
                  active={provider.identityVerified}
                  activeLabel="Verified"
                  inactiveLabel="Not verified"
                />
              </div>
            </div>

            {!provider.accountActive && (
              <p className="mt-5 rounded-lg bg-amber-50 p-3 text-xs leading-5 text-amber-800">
                This account is suspended. Reactivating it will not
                automatically make the provider available for bookings.
              </p>
            )}
          </Section>

          <Section
            title="Account status history"
            description="Administrative account activation changes, newest first."
          >
            {accountHistoryQuery.isPending ? (
              <div className="flex items-center gap-2 text-xs text-[#829087]">
                <LoaderCircle className="h-4 w-4 animate-spin" />
                Loading account history...
              </div>
            ) : accountHistoryQuery.isError ? (
              <div className="flex items-center justify-between gap-3 text-xs text-red-700">
                <span>{getErrorMessage(accountHistoryQuery.error)}</span>
                <button
                  type="button"
                  onClick={() => void accountHistoryQuery.refetch()}
                  className="font-semibold underline"
                >
                  Retry
                </button>
              </div>
            ) : accountHistoryQuery.data?.length ? (
              <div className="space-y-4">
                {accountHistoryQuery.data.map((entry) => (
                  <div
                    key={entry.id}
                    className="relative border-l-2 border-[#dce8dd] pl-4"
                  >
                    <div className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-[#6e9478]" />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <StatusPill
                        active={entry.accountActive}
                        activeLabel="Account activated"
                        inactiveLabel="Account suspended"
                      />
                      <span className="text-[10px] text-[#9aa69d]">
                        {formatDate(entry.changedAt)}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-5 text-[#63756a]">
                      {entry.reason}
                    </p>
                    <p className="mt-1 text-[10px] text-[#9aa69d]">
                      Changed by: {entry.changedBy}
                    </p>
                  </div>
                ))}
              </div>
            ) : (
              <HistoryEmpty>No account status changes recorded.</HistoryEmpty>
            )}
          </Section>
        </div>
      </div>

      <Section
        title="Identity verification history"
        description="Provider identity verification submissions and review records."
      >
        {verificationHistoryQuery.isPending ? (
          <div className="flex items-center gap-2 text-xs text-[#829087]">
            <LoaderCircle className="h-4 w-4 animate-spin" />
            Loading verification history...
          </div>
        ) : verificationHistoryQuery.isError ? (
          <div className="flex items-center justify-between gap-3 text-xs text-red-700">
            <span>{getErrorMessage(verificationHistoryQuery.error)}</span>
            <button
              type="button"
              onClick={() => void verificationHistoryQuery.refetch()}
              className="font-semibold underline"
            >
              Retry
            </button>
          </div>
        ) : verificationRecords.length ? (
          <div className="space-y-4">
            {verificationRecords.map((verification) => (
              <VerificationRecord
                key={verification.id}
                verification={verification}
                canViewDocuments={canViewDocuments}
              />
            ))}
          </div>
        ) : (
          <HistoryEmpty>
            No identity verification submissions are recorded for this provider.
          </HistoryEmpty>
        )}
      </Section>
    </div>
  );
}
