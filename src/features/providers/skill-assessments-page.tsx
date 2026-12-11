"use client";

import { useMemo, useState } from "react";
import {
  AlertCircle,
  CalendarClock,
  CheckCircle2,
  ClipboardCheck,
  Clock3,
  LoaderCircle,
  RefreshCw,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import type {
  ProviderSkillAssessment,
  SkillAssessmentStatus,
} from "@/api/types/provider-review.types";

import {
  useCompleteSkillAssessment,
  useScheduleSkillAssessment,
  useSkillAssessment,
  useSkillAssessments,
  useStartSkillAssessment,
} from "@/features/providers/hooks/use-provider-reviews";
import { useAdminSession } from "@/features/auth/providers/admin-session-provider";

const STATUS_OPTIONS: {
  value: "ALL" | SkillAssessmentStatus;
  label: string;
}[] = [
  { value: "ALL", label: "All statuses" },
  { value: "PENDING_SCHEDULING", label: "Pending scheduling" },
  { value: "SCHEDULED", label: "Scheduled" },
  { value: "IN_PROGRESS", label: "In progress" },
  { value: "VERIFIED", label: "Verified" },
  { value: "REJECTED", label: "Rejected" },
  { value: "REASSESSMENT_REQUIRED", label: "Reassessment required" },
];

function formatDate(value: string | null | undefined) {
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

function formatStatus(value: string) {
  return value
    .replaceAll("_", " ")
    .toLowerCase()
    .replace(/\b\w/g, (character) => character.toUpperCase());
}

function StatusPill({ status }: { status: string }) {
  const styles: Record<string, string> = {
    PENDING_SCHEDULING: "bg-amber-50 text-amber-700",
    SCHEDULED: "bg-blue-50 text-blue-700",
    IN_PROGRESS: "bg-violet-50 text-violet-700",
    VERIFIED: "bg-emerald-50 text-emerald-700",
    REJECTED: "bg-red-50 text-red-700",
    REASSESSMENT_REQUIRED: "bg-orange-50 text-orange-700",
  };

  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-semibold ${
        styles[status] ?? "bg-slate-100 text-slate-600"
      }`}
    >
      {formatStatus(status)}
    </span>
  );
}

function AssessmentRow({
  assessment,
  selected,
  onSelect,
}: {
  assessment: ProviderSkillAssessment;
  selected: boolean;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={`w-full border-b border-[#edf0eb] px-4 py-4 text-left transition last:border-0 hover:bg-[#fafcf9] ${
        selected ? "bg-[#f2f7f1]" : "bg-white"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#294638]">
            {assessment.providerDisplayName || "Provider"}
          </p>
          <p className="mt-1 truncate text-[10px] text-[#929d94]">
            {assessment.id}
          </p>
        </div>
        <StatusPill status={assessment.status} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-[#849187]">
        <span>{formatStatus(assessment.assessmentType)}</span>
        <span>{assessment.assessedSkills.length} skill(s)</span>
        <span>Created {formatDate(assessment.createdAt)}</span>
      </div>
    </button>
  );
}

function AssessmentDetail({
  assessment,
  canVerify,
  onRefresh,
}: {
  assessment: ProviderSkillAssessment;
  canVerify: boolean;
  onRefresh: () => void;
}) {
  const scheduleMutation = useScheduleSkillAssessment();
  const startMutation = useStartSkillAssessment();
  const completeMutation = useCompleteSkillAssessment();

  const [scheduledAt, setScheduledAt] = useState("");
  const [assessmentNotes, setAssessmentNotes] = useState("");
  const [evidenceIds, setEvidenceIds] = useState("");
  const [reassessmentDueDate, setReassessmentDueDate] = useState("");
  const [feedback, setFeedback] = useState("");

  const isPending =
    scheduleMutation.isPending ||
    startMutation.isPending ||
    completeMutation.isPending;

  const actionError =
    scheduleMutation.error || startMutation.error || completeMutation.error;

  const evidenceMediaIds = useMemo(
    () =>
      evidenceIds
        .split(/[\n,;]/)
        .map((value) => value.trim())
        .filter(Boolean),
    [evidenceIds],
  );

  function schedule() {
    if (!scheduledAt) return;

    scheduleMutation.mutate(
      {
        assessmentId: assessment.id,
        request: {
          scheduledAt: new Date(scheduledAt).toISOString(),
        },
      },
      {
        onSuccess: () => {
          setFeedback("Assessment scheduled successfully.");
          setScheduledAt("");
          onRefresh();
        },
      },
    );
  }

  function start() {
    startMutation.mutate(assessment.id, {
      onSuccess: () => {
        setFeedback("Assessment marked as in progress.");
        onRefresh();
      },
    });
  }

  function complete(action: "verify" | "reject" | "require-reassessment") {
    if (assessmentNotes.trim().length < 1) return;

    completeMutation.mutate(
      {
        assessmentId: assessment.id,
        action,
        request: {
          assessmentNotes: assessmentNotes.trim(),
          evidenceMediaIds,
          reassessmentDueDate:
            action === "require-reassessment"
              ? reassessmentDueDate || null
              : null,
        },
      },
      {
        onSuccess: () => {
          setFeedback("Assessment decision recorded successfully.");
          setAssessmentNotes("");
          setEvidenceIds("");
          setReassessmentDueDate("");
          onRefresh();
        },
      },
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#92a095]">
            Assessment details
          </p>
          <h2 className="mt-1 text-lg font-semibold text-[#294638]">
            {assessment.providerDisplayName || "Provider assessment"}
          </h2>
          <p className="mt-1 break-all text-[10px] text-[#929d94]">
            {assessment.id}
          </p>
        </div>
        <StatusPill status={assessment.status} />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="rounded-xl bg-[#f8faf7] p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#94a096]">
            Assessment type
          </p>
          <p className="mt-1 text-xs font-semibold text-[#425c4a]">
            {formatStatus(assessment.assessmentType)}
          </p>
        </div>
        <div className="rounded-xl bg-[#f8faf7] p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#94a096]">
            Outcome
          </p>
          <p className="mt-1 text-xs font-semibold text-[#425c4a]">
            {assessment.outcome
              ? formatStatus(assessment.outcome)
              : "Not completed"}
          </p>
        </div>
        <div className="rounded-xl bg-[#f8faf7] p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#94a096]">
            Scheduled
          </p>
          <p className="mt-1 text-xs font-semibold text-[#425c4a]">
            {formatDate(assessment.scheduledAt)}
          </p>
        </div>
        <div className="rounded-xl bg-[#f8faf7] p-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#94a096]">
            Completed
          </p>
          <p className="mt-1 text-xs font-semibold text-[#425c4a]">
            {formatDate(assessment.completedAt)}
          </p>
        </div>
      </div>

      <section>
        <h3 className="text-xs font-semibold text-[#405b48]">
          Skills being assessed
        </h3>
        {assessment.assessedSkills.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-2">
            {assessment.assessedSkills.map((skill, index) => (
              <span
                key={`${skill}-${index}`}
                className="rounded-lg border border-[#e2eae0] bg-[#f8faf7] px-3 py-2 text-[11px] font-medium text-[#58705d]"
              >
                {skill}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-2 text-xs text-[#929d94]">
            No skill labels were returned for this assessment.
          </p>
        )}
      </section>

      {assessment.evidenceMediaIds.length > 0 && (
        <section>
          <h3 className="text-xs font-semibold text-[#405b48]">
            Submitted evidence
          </h3>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {assessment.evidenceMediaIds.map((mediaId) => (
              <a
                key={mediaId}
                href={`/api/admin/media/${mediaId}/content`}
                target="_blank"
                rel="noreferrer"
                className="break-all rounded-lg border border-[#e5ebe4] px-3 py-2 text-[10px] font-medium text-[#52745d] hover:bg-[#f7faf6]"
              >
                Open evidence · {mediaId}
              </a>
            ))}
          </div>
        </section>
      )}

      {assessment.assessmentNotes && (
        <section className="rounded-xl border border-[#e7ece5] p-4">
          <h3 className="text-xs font-semibold text-[#405b48]">
            Existing assessment notes
          </h3>
          <p className="mt-2 whitespace-pre-wrap text-xs leading-5 text-[#65756a]">
            {assessment.assessmentNotes}
          </p>
        </section>
      )}

      {assessment.previousAssessmentId && (
        <p className="break-all text-[11px] text-[#8c998f]">
          Previous assessment: {assessment.previousAssessmentId}
        </p>
      )}

      {feedback && (
        <div className="flex items-center gap-2 rounded-lg border border-emerald-100 bg-emerald-50 px-3 py-2.5 text-xs text-emerald-700">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          {feedback}
        </div>
      )}

      {actionError && (
        <div className="flex items-start gap-2 rounded-lg border border-red-100 bg-red-50 px-3 py-2.5 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {actionError instanceof Error
            ? actionError.message
            : "The assessment action could not be completed."}
        </div>
      )}

      {!canVerify && (
        <div className="rounded-lg border border-amber-100 bg-amber-50 px-3 py-3 text-xs text-amber-800">
          You can view assessment details, but need PROVIDER_VERIFY permission
          to perform assessment actions.
        </div>
      )}

      {canVerify && assessment.status === "PENDING_SCHEDULING" && (
        <section className="border-t border-[#edf0eb] pt-5">
          <h3 className="text-sm font-semibold text-[#294638]">
            Schedule assessment
          </h3>
          <p className="mt-1 text-xs text-[#89968d]">
            Select a future date and time for the assessment.
          </p>
          <input
            type="datetime-local"
            value={scheduledAt}
            onChange={(event) => setScheduledAt(event.target.value)}
            min={new Date(Date.now() + 60_000).toISOString().slice(0, 16)}
            className="mt-3 h-11 w-full rounded-lg border border-[#e0e8de] bg-white px-3 text-xs text-[#405b48] outline-none focus:border-[#789a80]"
          />
          <button
            type="button"
            disabled={isPending || !scheduledAt}
            onClick={schedule}
            className="mt-3 inline-flex h-10 items-center gap-2 rounded-lg bg-[#214c39] px-4 text-xs font-semibold text-white hover:bg-[#173d2d] disabled:opacity-50"
          >
            {isPending ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <CalendarClock className="h-4 w-4" />
            )}
            Schedule assessment
          </button>
        </section>
      )}

      {canVerify && assessment.status === "SCHEDULED" && (
        <section className="border-t border-[#edf0eb] pt-5">
          <h3 className="text-sm font-semibold text-[#294638]">
            Begin assessment
          </h3>
          <p className="mt-1 text-xs text-[#89968d]">
            Starting the assessment records its start time.
          </p>
          <button
            type="button"
            disabled={isPending}
            onClick={start}
            className="mt-3 inline-flex h-10 items-center gap-2 rounded-lg bg-[#214c39] px-4 text-xs font-semibold text-white hover:bg-[#173d2d] disabled:opacity-50"
          >
            {isPending ? (
              <LoaderCircle className="h-4 w-4 animate-spin" />
            ) : (
              <Clock3 className="h-4 w-4" />
            )}
            Start assessment
          </button>
        </section>
      )}

      {canVerify && assessment.status === "IN_PROGRESS" && (
        <section className="space-y-3 border-t border-[#edf0eb] pt-5">
          <div>
            <h3 className="text-sm font-semibold text-[#294638]">
              Record assessment outcome
            </h3>
            <p className="mt-1 text-xs text-[#89968d]">
              Add the assessment notes and any evidence media IDs supplied by
              the assessment process.
            </p>
          </div>

          <label className="block text-xs font-semibold text-[#405b48]">
            Assessment notes
          </label>
          <textarea
            rows={4}
            maxLength={4000}
            value={assessmentNotes}
            onChange={(event) => setAssessmentNotes(event.target.value)}
            placeholder="Document the assessment findings and decision rationale."
            className="w-full resize-y rounded-lg border border-[#e0e8de] bg-white px-3 py-2.5 text-xs leading-5 text-[#405b48] outline-none focus:border-[#789a80]"
          />

          <label className="block text-xs font-semibold text-[#405b48]">
            Evidence media IDs (optional)
          </label>
          <textarea
            rows={2}
            value={evidenceIds}
            onChange={(event) => setEvidenceIds(event.target.value)}
            placeholder="Paste media UUIDs separated by commas or new lines."
            className="w-full resize-y rounded-lg border border-[#e0e8de] bg-white px-3 py-2.5 text-xs leading-5 text-[#405b48] outline-none focus:border-[#789a80]"
          />

          <label className="block text-xs font-semibold text-[#405b48]">
            Reassessment due date
          </label>
          <input
            type="date"
            value={reassessmentDueDate}
            onChange={(event) => setReassessmentDueDate(event.target.value)}
            className="h-10 w-full rounded-lg border border-[#e0e8de] bg-white px-3 text-xs text-[#405b48] outline-none focus:border-[#789a80]"
          />

          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              disabled={isPending || !assessmentNotes.trim()}
              onClick={() => complete("verify")}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#214c39] px-4 text-xs font-semibold text-white hover:bg-[#173d2d] disabled:opacity-50"
            >
              <ShieldCheck className="h-4 w-4" />
              Verify skills
            </button>

            <button
              type="button"
              disabled={isPending || !assessmentNotes.trim()}
              onClick={() => complete("reject")}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-red-200 bg-white px-4 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:opacity-50"
            >
              <XCircle className="h-4 w-4" />
              Reject
            </button>

            <button
              type="button"
              disabled={
                isPending || !assessmentNotes.trim() || !reassessmentDueDate
              }
              onClick={() => complete("require-reassessment")}
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-amber-200 bg-white px-4 text-xs font-semibold text-amber-800 hover:bg-amber-50 disabled:opacity-50"
            >
              <RefreshCw className="h-4 w-4" />
              Require reassessment
            </button>
          </div>
        </section>
      )}

      {(assessment.status === "VERIFIED" ||
        assessment.status === "REJECTED" ||
        assessment.status === "REASSESSMENT_REQUIRED") && (
        <div className="rounded-xl border border-[#e7ece5] bg-[#fafcf9] p-4">
          <p className="text-xs font-semibold text-[#405b48]">
            Assessment decision completed
          </p>
          <p className="mt-1 text-xs text-[#89968d]">
            Current status: {formatStatus(assessment.status)}
            {assessment.reassessmentDueDate
              ? ` · Reassessment due ${assessment.reassessmentDueDate}`
              : ""}
          </p>
        </div>
      )}
    </div>
  );
}

export function SkillAssessmentsPage() {
  const { hasPermission } = useAdminSession();
  const canRead = hasPermission("PROVIDER_READ");
  const canVerify = hasPermission("PROVIDER_VERIFY");

  const [status, setStatus] = useState<"ALL" | SkillAssessmentStatus>("ALL");
  const [selectedId, setSelectedId] = useState("");

  const query = useSkillAssessments(
    status === "ALL" ? undefined : status,
    canRead,
  );

  const assessments = query.data ?? [];

  const selectedAssessmentQuery = useSkillAssessment(
    selectedId,
    Boolean(selectedId) && canRead,
  );

  function refreshAssessment() {
    void selectedAssessmentQuery.refetch();
    void query.refetch();
  }

  if (!canRead) {
    return (
      <div className="rounded-2xl border border-[#e7ece5] bg-white p-8 text-center">
        <ClipboardCheck className="mx-auto h-8 w-8 text-[#a2b0a4]" />
        <h2 className="mt-3 text-sm font-semibold text-[#294638]">
          Permission required
        </h2>
        <p className="mt-1 text-xs text-[#89968d]">
          You need the PROVIDER_READ permission to view skill assessments.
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
            Skill assessments
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-[#87948a]">
            Schedule practical assessments, record results, and manage provider
            skill verification.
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
          Refresh
        </button>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[#e7ece5] bg-white p-4">
          <p className="text-[11px] font-medium text-[#89968d]">
            Assessments returned
          </p>
          <p className="mt-2 text-2xl font-semibold text-[#294638]">
            {assessments.length}
          </p>
        </div>
        <div className="rounded-xl border border-[#e7ece5] bg-white p-4">
          <p className="text-[11px] font-medium text-[#89968d]">In progress</p>
          <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-violet-700">
            <Clock3 className="h-4 w-4" />
            {assessments.filter((item) => item.status === "IN_PROGRESS").length}
          </p>
        </div>
        <div className="rounded-xl border border-[#e7ece5] bg-white p-4">
          <p className="text-[11px] font-medium text-[#89968d]">Verified</p>
          <p className="mt-2 flex items-center gap-2 text-sm font-semibold text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            {assessments.filter((item) => item.status === "VERIFIED").length}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <label className="text-xs font-semibold text-[#526b58]">
          Filter by status
        </label>
        <select
          value={status}
          onChange={(event) => {
            setStatus(event.target.value as "ALL" | SkillAssessmentStatus);
            setSelectedId("");
          }}
          className="h-10 min-w-56 rounded-lg border border-[#e1e9df] bg-white px-3 text-xs text-[#526b58] outline-none focus:border-[#789a80]"
        >
          {STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {query.isError && (
        <div className="flex items-start gap-2 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-xs text-red-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {query.error instanceof Error
            ? query.error.message
            : "Unable to load skill assessments."}
        </div>
      )}

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(320px,0.85fr)_minmax(0,1.4fr)]">
        <section className="overflow-hidden rounded-2xl border border-[#e7ece5] bg-white">
          <div className="flex items-center justify-between border-b border-[#edf0eb] px-4 py-4">
            <h2 className="text-sm font-semibold text-[#294638]">
              Assessment queue
            </h2>
            <span className="text-[11px] text-[#929d94]">
              {assessments.length} record(s)
            </span>
          </div>

          {query.isPending ? (
            <div className="flex min-h-48 items-center justify-center gap-2 text-xs text-[#849287]">
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Loading assessments…
            </div>
          ) : assessments.length === 0 ? (
            <div className="px-5 py-12 text-center">
              <ClipboardCheck className="mx-auto h-8 w-8 text-[#a2b0a4]" />
              <p className="mt-3 text-xs font-semibold text-[#526b58]">
                No assessments found
              </p>
              <p className="mt-1 text-[11px] text-[#929d94]">
                Try another status filter or refresh the queue.
              </p>
            </div>
          ) : (
            <div className="max-h-[760px] overflow-y-auto">
              {assessments.map((assessment) => (
                <AssessmentRow
                  key={assessment.id}
                  assessment={assessment}
                  selected={selectedId === assessment.id}
                  onSelect={() => setSelectedId(assessment.id)}
                />
              ))}
            </div>
          )}
        </section>

        <section className="min-h-[420px] rounded-2xl border border-[#e7ece5] bg-white p-5 sm:p-6">
          {!selectedId ? (
            <div className="flex min-h-[380px] flex-col items-center justify-center text-center">
              <ClipboardCheck className="h-9 w-9 text-[#a2b0a4]" />
              <h2 className="mt-3 text-sm font-semibold text-[#294638]">
                Select an assessment
              </h2>
              <p className="mt-1 max-w-xs text-xs leading-5 text-[#89968d]">
                Choose an assessment from the queue to inspect its skills,
                evidence, schedule, and available actions.
              </p>
            </div>
          ) : selectedAssessmentQuery.isPending ? (
            <div className="flex min-h-[380px] items-center justify-center gap-2 text-xs text-[#849287]">
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Loading assessment details…
            </div>
          ) : selectedAssessmentQuery.isError ? (
            <div className="flex min-h-[380px] flex-col items-center justify-center text-center">
              <AlertCircle className="h-8 w-8 text-red-500" />
              <p className="mt-3 text-sm font-semibold text-[#294638]">
                Unable to load assessment
              </p>
              <p className="mt-1 text-xs text-[#89968d]">
                {selectedAssessmentQuery.error instanceof Error
                  ? selectedAssessmentQuery.error.message
                  : "Please try again."}
              </p>
              <button
                type="button"
                onClick={() => selectedAssessmentQuery.refetch()}
                className="mt-3 text-xs font-semibold text-[#52745d] underline"
              >
                Retry
              </button>
            </div>
          ) : selectedAssessmentQuery.data ? (
            <AssessmentDetail
              assessment={selectedAssessmentQuery.data}
              canVerify={canVerify}
              onRefresh={refreshAssessment}
            />
          ) : null}
        </section>
      </div>
    </div>
  );
}
