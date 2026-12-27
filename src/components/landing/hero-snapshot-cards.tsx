import {
  AlertTriangle,
  CheckCircle2,
  FileUp,
  Mail,
  ShieldCheck,
  TrendingUp,
  Wallet,
} from "lucide-react";

interface CardProps {
  compact?: boolean;
  className?: string;
}

export function OpeningBalancesCard({ compact = false, className = "" }: CardProps) {
  return (
    <div
      className={`rounded-[12px] bg-surface-container-lowest text-on-surface border border-outline-variant border-l-[3px] border-l-primary ${
        compact ? "p-3.5 shadow-elevated space-y-2.5" : "p-4 shadow-card space-y-3"
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-2 pb-2 border-b border-outline-variant">
        <div className="flex items-center gap-2 min-w-0">
          <span
            className={`${
              compact ? "w-7 h-7 rounded-[8px]" : "w-9 h-9 rounded-[10px]"
            } bg-secondary-container/55 text-primary inline-flex items-center justify-center shrink-0`}
          >
            <Wallet className={compact ? "w-3.5 h-3.5" : "w-4 h-4"} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p
              className={`${compact ? "text-xs" : "text-sm"} font-semibold text-on-surface truncate`}
            >
              Opening Balances
            </p>
            {!compact ? (
              <p className="text-xs text-on-surface-variant">2 monitored accounts</p>
            ) : null}
          </div>
        </div>
        <span className="px-2 py-0.5 rounded-[6px] bg-secondary-container/60 text-[10px] font-mono font-semibold text-primary shrink-0">
          WAT
        </span>
      </div>

      {compact ? (
        <>
          <div className="space-y-2.5 text-xs">
            <div className="flex items-baseline justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-on-surface truncate">Alpha Commodities</p>
                <p className="text-[10px] font-mono text-on-surface-variant truncate">
                  Wema Bank · ***1234
                </p>
              </div>
              <span className="font-bold tabular-nums text-on-surface shrink-0">₦8,000,000</span>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-on-surface truncate">Horizon Trading</p>
                <p className="text-[10px] font-mono text-on-surface-variant truncate">
                  Stanbic Bank · **5678
                </p>
              </div>
              <span className="font-bold tabular-nums text-on-surface shrink-0">₦15,000,000</span>
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-2 pt-2 border-t border-outline-variant text-xs">
            <span className="text-on-surface-variant">Total</span>
            <span className="font-bold tabular-nums text-on-surface">₦23,000,000</span>
          </div>
        </>
      ) : (
        <div className="flex justify-end">
          <span className="text-lg font-bold tabular-nums text-on-surface">₦23,000,000</span>
        </div>
      )}
    </div>
  );
}

export function ReconciliationMetricsCard({ compact = false, className = "" }: CardProps) {
  return (
    <div
      className={`rounded-[12px] bg-surface-container-lowest text-on-surface border border-outline-variant border-l-[3px] border-l-success ${
        compact ? "p-3.5 shadow-elevated" : "p-4 shadow-card space-y-3"
      } ${className}`}
    >
      <div className={`flex items-center gap-2 ${compact ? "mb-2.5" : ""}`}>
        <span
          className={`${
            compact ? "w-6 h-6 rounded-[7px]" : "w-7 h-7 rounded-[8px]"
          } bg-success/10 text-success inline-flex items-center justify-center shrink-0`}
        >
          <ShieldCheck className={compact ? "w-3.5 h-3.5" : "w-4 h-4"} aria-hidden="true" />
        </span>
        <p className={`${compact ? "text-xs" : "text-sm"} font-semibold text-on-surface`}>
          Reconciliation Metrics
        </p>
      </div>
      <div className="grid grid-cols-2 divide-x divide-outline-variant">
        <div className="pr-3">
          <p
            className={
              compact ? "text-[11px] text-on-surface-variant" : "text-xs text-on-surface-variant"
            }
          >
            Verified
          </p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <p className={`${compact ? "text-lg" : "text-xl"} font-bold tabular-nums text-success`}>
              141
            </p>
            <span
              className={`${
                compact ? "w-5 h-5" : "w-6 h-6"
              } rounded-full bg-success/10 text-success inline-flex items-center justify-center`}
            >
              <TrendingUp className={compact ? "w-3 h-3" : "w-3.5 h-3.5"} aria-hidden="true" />
            </span>
          </div>
        </div>
        <div className="pl-3">
          <p
            className={
              compact ? "text-[11px] text-on-surface-variant" : "text-xs text-on-surface-variant"
            }
          >
            Quarantined
          </p>
          <div className="flex items-center gap-1.5 mt-0.5">
            <p
              className={`${compact ? "text-lg" : "text-xl"} font-bold tabular-nums text-tertiary`}
            >
              53
            </p>
            <AlertTriangle
              className={`${compact ? "w-3.5 h-3.5" : "w-4 h-4"} text-tertiary`}
              aria-hidden="true"
            />
          </div>
        </div>
      </div>
      {compact ? (
        <p className="text-[11px] text-on-surface-variant mt-2.5 pt-2 border-t border-outline-variant">
          Duplicates &amp; malformed alerts isolated
        </p>
      ) : null}
    </div>
  );
}

export function UploadAlertEmailCard({ compact = false, className = "" }: CardProps) {
  return (
    <div
      className={`rounded-[12px] bg-surface-container-lowest text-on-surface border border-outline-variant border-l-[3px] border-l-primary ${
        compact ? "p-3.5 shadow-elevated space-y-2.5" : "p-4 shadow-card space-y-3"
      } ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            className={`${
              compact ? "w-7 h-7 rounded-[8px]" : "w-9 h-9 rounded-[10px]"
            } bg-secondary-container/55 text-primary inline-flex items-center justify-center shrink-0`}
          >
            <Mail className={compact ? "w-3.5 h-3.5" : "w-4 h-4"} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p
              className={`${compact ? "text-xs" : "text-sm"} font-semibold text-on-surface truncate`}
            >
              Upload Alert Email
            </p>
            <p
              className={`${
                compact ? "text-[10px]" : "text-xs"
              } font-mono text-on-surface-variant truncate mt-0.5`}
            >
              .csv .mbox .png
            </p>
          </div>
        </div>
        <span
          className={`${
            compact ? "w-8 h-8" : "w-9 h-9"
          } rounded-[8px] bg-surface-container-low border border-outline-variant text-primary inline-flex items-center justify-center shrink-0`}
        >
          <FileUp className="w-4 h-4" aria-hidden="true" />
        </span>
      </div>
      <div
        className={`flex items-center gap-1.5 border-t border-outline-variant font-medium text-success ${
          compact ? "pt-2 text-[11px]" : "pt-2.5 text-xs"
        }`}
      >
        <CheckCircle2
          className={`${compact ? "w-3.5 h-3.5" : "w-4 h-4"} text-success shrink-0`}
          aria-hidden="true"
        />
        <span>Reconciled deterministically</span>
      </div>
    </div>
  );
}
