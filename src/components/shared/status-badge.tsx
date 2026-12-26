import type { StatusBadgeProps } from "@/types";

const POSITIVE_STATUSES = new Set(["VERIFIED", "MATCHED", "COMPLETED", "RESOLVED", "CREDIT"]);

const NEGATIVE_STATUSES = new Set([
  "LOW_LIQUIDITY",
  "LARGE_OUTGOING_TRANSFER",
  "CRITICAL",
  "WARNING",
  "FAILED",
  "FAILED_ATTEMPT",
  "DEBIT",
  "VARIANCE",
  "OPEN",
]);

export function StatusBadge({ status }: StatusBadgeProps) {
  const upper = status.toUpperCase();
  const label = upper.replace(/_/g, " ");

  if (POSITIVE_STATUSES.has(upper)) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] text-xs font-semibold bg-secondary-container/40 text-success border border-success/30">
        <span aria-hidden="true">↗</span>
        <span>{label}</span>
      </span>
    );
  }

  if (NEGATIVE_STATUSES.has(upper)) {
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] text-xs font-semibold bg-error-container text-on-error-container border border-error/30">
        <span aria-hidden="true">↘</span>
        <span>{label}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[6px] text-xs font-semibold bg-surface-container-high text-on-surface-variant border border-outline-variant">
      <span aria-hidden="true">—</span>
      <span>{label}</span>
    </span>
  );
}
