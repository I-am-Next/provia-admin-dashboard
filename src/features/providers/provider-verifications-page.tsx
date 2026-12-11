"use client";

import { useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  ExternalLink,
  FileText,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import type {
  ProviderVerification,
  ProviderVerificationAction,
} from "@/api/types/provider-review.types";

import {
  usePendingProviderVerifications,
  useReviewProviderVerification,
} from "@/features/providers/hooks/use-provider-reviews";
import { useAdminSession } from "@/features/auth/providers/admin-session-provider";

const ACTIONS: {
  value: ProviderVerificationAction;
  label: string;
  description: string;
}[] = [
  {
    value: "approve",
    label: "Approve",
    description:
      "Confirm that the submitted identity documents are acceptable.",
  },
  {
    value: "reject",
    label: "Reject",
    description: "Reject this verification submission.",
  },
  {
    value: "request-resubmission",
    label: "Request resubmission",
    description: "Ask the provider to submit corrected documents.",
  },
  {
    value: "suspend",
    label: "Suspend verification",
    description: "Suspend the provider's verification status.",
  },
  {
    value: "reinstate",
    label: "Reinstate",
    description: "Reinstate a previously suspended verification.",
  },
];

function formatDate(value: string | null) {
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

function StatusPill({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING_REVIEW: "bg-amber-50 text-amber-700",
    VERIFIED: "bg-emerald-50 text-emerald-700",
    REJECTED: "bg-red-50 text-red-700",
    RESUBMISSION_REQUIRED: "bg-orange-50 text-orange-700",
    SUSPENDED: "bg-slate-100 text-slate-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold ${
        styles[status] ?? "bg-slate-100 text-slate-600"
      }`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
}

function DocumentLink({
  verificationId,
  documentType,
  label,
  available,
}: {
  verificationId: string;
  documentType: "IDENTITY" | "PROOF_OF_ADDRESS";
  label: string;
  available: boolean;
}) {
  if (!available) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-dashed border-[#e4eae3] px-3 py-3 text-xs text-[#9aa69c]">
        <FileText className="h-4 w-4" />
        {label} not supplied
      </div>
    );
  }

  const href = `/api/admin/provider-verifications/${verificationId}/documents/${documentType}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="flex items-center justify-between gap-3 rounded-lg border border-[#e5ebe4] bg-[#fafcf9] px-3 py-3 text-xs font-semibold text-[#42634e] transition hover:border-[#b9cbbb] hover:bg-[#f4f8f3]"
    >
      <span className="flex items-center gap-2">
        <FileText className="h-4 w-4" />
        {label}
      </span>
      <ExternalLink className="h-3.5 w-3.5 shrink-0" />
    </a>
  );
}

function VerificationCard({
  verification,
  onReview,
  isPending,
}: {
  verification: ProviderVerification;
  onReview: (
    verificationId: string,
    action: ProviderVerificationAction,
    reason: string,
  ) => void;
  isPending: boolean;
}) {
  const [action, setAction] = useState<ProviderVerificationAction>("approve");
  const [reason, setReason] = useState("");

  const selectedAction = ACTIONS.find((item) => item.value === action)!;

  function submit() {
    if (reason.trim().length < 5) return;

    onReview(verification.id, action, reason.trim());
  }

  return (
    <article className="rounded-2xl border border-[#e7ece5] bg-white p-5 shadow-[0_2px_12px_rgba(30,55,39,0.035)]">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[#294638]">
            Provider verification
          </p>
          <p className="mt-1 break-all text-[11px] text-[#89968d]">
            Verification ID: {verification.id}
          </p>
          <p className="mt-1 break-all text-[11px] text-[#89968d]">
            Provider profile: {verification.providerProfileId}
          </p>
        </div>

        <StatusPill status={verification.status} />
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <DocumentLink
          verificationId={verification.id}
          documentType="IDENTITY"
          label="Identity document"
          available={Boolean(verification.identityDocumentMediaId)}
        />

        <DocumentLink
          verificationId={verification.id}
          documentType="PROOF_OF_ADDRESS"
          label="Proof of address"
          available={Boolean(verification.proofOfAddressMediaId)}
        />
      </div>

      <div className="mt-4 grid gap-3 rounded-xl bg-[#f8faf7] p-4 sm:grid-cols-2">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#94a096]">
            Submitted
          </p>
          <p className="mt-1 text-xs font-medium text-[#425c4a]">
            {formatDate(verification.submittedAt)}
          </p>
        </div>

        <div>
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#94a096]">
            Last reviewed
          </p>
          <p className="mt-1 text-xs font-medium text-[#425c4a]">
            {formatDate(verification.reviewedAt)}
          </p>
        </div>
      </div>

      {verification.reviewNote && (
        <div className="mt-3 rounded-lg border border-[#edf0eb] px-3 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#94a096]">
            Previous review note
          </p>
          <p className="mt-1 whitespace-pre-wrap text-xs leading-5 text-[#5d6d61]">
            {verification.reviewNote}
          </p>
        </div>
      )}

      <div className="mt-5 border-t border-[#edf0eb] pt-4">
        <label className="block text-xs font-semibold text-[#405b48]">
          Review action
        </label>

        <select
          value={action}
          onChange={(event) =>
            setAction(event.target.value as ProviderVerificationAction)
          }
          className="mt-2 h-10 w-full rounded-lg border border-[#e0e8de] bg-white px-3 text-xs text-[#405b48] outline-none transition focus:border-[#789a80]"
        >
          {ACTIONS.map((item) => (
            <option key={item.value} value={item.value}>
              {item.label}
            </option>
          ))}
        </select>

        <p className="mt-2 text-[11px] leading-5 text-[#89968d]">
          {selectedAction.description}
        </p>

        <label className="mt-3 block text-xs font-semibold text-[#405b48]">
          Review reason / note
        </label>
        <textarea
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          maxLength={1000}
          rows={3}
          placeholder="Explain the decision. Minimum 5 characters."
          className="mt-2 w-full resize-y rounded-lg border border-[#e0e8de] bg-white px-3 py-2.5 text-xs leading-5 text-[#405b48] outline-none transition placeholder:text-[#a7b1a8] focus:border-[#789a80]"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <p className="text-[10px] text-[#9aa69c]">
            {reason.trim().length}/1000 characters
          </p>

          <button
            type="button"
            disabled={isPending || reason.trim().length < 5}
            onClick={submit}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#214c39] px-4 text-xs font-semibold text-white transition hover:bg-[#173d2d] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isPending ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <ShieldCheck className="h-4 w-4" />
            )}
            Submit decision
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProviderVerificationsPage() {
  const { hasPermission } = useAdminSession();
  const canReview = hasPermission("PROVIDER_VERIFY");

  const query = usePendingProviderVerifications(canReview);
  const reviewMutation = useReviewProviderVerification();

  const verifications = query.data ?? [];

  function handleReview(
    verificationId: string,
    action: ProviderVerificationAction,
    reason: string,
  ) {
    reviewMutation.mutate({ verificationId, action, reason });
  }

  if (!canReview) {
    return (
      <div className="rounded-2xl border border-[#e7ece5] bg-white p-8 text-center">
        <ShieldCheck className="mx-auto h-8 w-8 text-[#a2b0a4]" />
        <h2 className="mt-3 text-sm font-semibold text-[#294638]">
          Permission required
        </h2>
        <p className="mt-1 text-xs text-[#89968d]">
          You need the PROVIDER_VERIFY permission to review provider identity
          documents.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#829487]">
            Provider operations
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-[#234333]">
            Identity verification
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#87948a]">
            Review submitted identity and address documents, then record an
            auditable decision.
          </p>
        </div>

        <button
          type="button"
          onClick={() => query.refetch()}
          disabled={query.isFetching}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#e1e9df] bg-white px-3 text-xs font-semibold text-[#526b58] transition hover:bg-[#f7faf6] disabled:opacity-50"
        >
          <RefreshCw
            className={`h-3.5 w-3.5 ${query.isFetching ? "animate-spin" : ""}`}
          />
          Refresh queue
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#e7ece5] bg-white p-4">
          <p className="text-[11px] font-medium text-[#89968d]">
            Pending records
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#294638]">
            {verifications.length}
          </p>
        </div>
        <div className="rounded-xl border border-[#e7ece5] bg-white p-4">
          <p className="text-[11px] font-medium text-[#89968d]">
            Awaiting review
          </p>
          <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-amber-700">
            <Clock3 className="h-4 w-4" />
            {
              verifications.filter((item) => item.status === "PENDING_REVIEW")
                .length
            }
          </p>
        </div>
        <div className="rounded-xl border border-[#e7ece5] bg-white p-4">
          <p className="text-[11px] font-medium text-[#89968d]">Queue status</p>
          <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            Live from Provider Service
          </p>
        </div>
      </div>

      {reviewMutation.isError && (
        <div className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {reviewMutation.error instanceof Error
            ? reviewMutation.error.message
            : "The review action could not be completed."}
        </div>
      )}

      {query.isPending && (
        <div className="flex min-h-48 items-center justify-center gap-2 text-sm text-[#849287]">
          <LoaderCircle className="h-5 w-5 animate-spin" />
          Loading verification queue…
        </div>
      )}

      {query.isError && (
        <div className="rounded-xl border border-red-100 bg-red-50 p-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-red-700">
            <XCircle className="h-4 w-4" />
            Unable to load verification queue
          </div>
          <p className="mt-1 text-xs text-red-600">
            {query.error instanceof Error
              ? query.error.message
              : "Please try again."}
          </p>
          <button
            type="button"
            onClick={() => query.refetch()}
            className="mt-3 text-xs font-semibold text-red-700 underline"
          >
            Retry
          </button>
        </div>
      )}

      {!query.isPending && !query.isError && verifications.length === 0 && (
        <div className="rounded-2xl border border-dashed border-[#dfe8dd] bg-white px-6 py-14 text-center">
          <CheckCircle2 className="mx-auto h-9 w-9 text-[#8eaa93]" />
          <h2 className="mt-3 text-sm font-semibold text-[#294638]">
            No pending verifications
          </h2>
          <p className="mt-1 text-xs text-[#89968d]">
            New provider submissions will appear here when they require review.
          </p>
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-2">
        {verifications.map((verification) => (
          <VerificationCard
            key={verification.id}
            verification={verification}
            onReview={handleReview}
            isPending={
              reviewMutation.isPending &&
              reviewMutation.variables?.verificationId === verification.id
            }
          />
        ))}
      </div>
    </div>
  );
}
