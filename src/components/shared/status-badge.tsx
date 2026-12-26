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

const ACTION_BADGE_STYLES: Record<string, string> = {
  USER_SIGNUP: "text-success",
  USER_LOGIN: "text-primary",
  USER_FIRST_LOGIN: "text-primary",
  USER_PROFILE_UPDATED: "text-on-surface",
  USER_PASSWORD_CHANGED: "text-tertiary",
  USER_PASSWORD_RESET: "text-error",
  USER_AVATAR_UPDATED: "text-secondary",
  ACCOUNT_CREATED: "text-success",
  ACCOUNT_UPDATED: "text-primary-container",
  ACCOUNT_DELETED: "text-error",
  INGESTION_COMPLETED: "text-secondary",
  EXCEPTION_REPROCESSED: "text-primary",
  EXCEPTION_DISMISSED: "text-on-surface-variant",
  ALERT_ACKNOWLEDGED: "text-tertiary",
  ALERT_RESOLVED: "text-success",
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const upper = status.toUpperCase();
  const label = upper.replace(/_/g, " ");

  const actionStyle = ACTION_BADGE_STYLES[upper];
  if (actionStyle) {
    return <span className={`text-xs font-bold tracking-wide ${actionStyle}`}>{label}</span>;
  }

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
