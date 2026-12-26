"use client";

import { PortalLoadingState } from "@/components/shared/portal-loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { EXCEPTION_CATEGORY_LABELS, ROUTES } from "@/constants";
import { usePortfolioSummary } from "@/hooks/useTreasury";
import type { SortOrder } from "@/types";
import { formatCurrency } from "@/utils/currency";
import { ArrowRight, ArrowUpDown, UploadCloud } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

const EXCEPTION_CATEGORY_META: Record<string, { barClass: string; hint: string }> = {
  UNMAPPED_ACCOUNT: {
    barClass: "bg-primary",
    hint: "Needs account mapping",
  },
  DUPLICATE_OR_RESEND: {
    barClass: "bg-secondary",
    hint: "Already posted to ledger",
  },
  INCOMPLETE_OR_UNREADABLE: {
    barClass: "bg-tertiary",
    hint: "Missing amount or fields",
  },
  FAILED_ATTEMPT: {
    barClass: "bg-error",
    hint: "Unsuccessful transfer",
  },
  NON_TRANSACTION_NOTICE: {
    barClass: "bg-outline",
    hint: "Bank service notice",
  },
};

export default function DashboardOverviewPage() {
  const { data, isLoading } = usePortfolioSummary();
  const [trendSort, setTrendSort] = useState<SortOrder>("desc");

  if (isLoading) {
    return <PortalLoadingState variant="dashboard" label="Loading portfolio liquidity..." />;
  }

  const exceptionBreakdown = data?.exceptionBreakdown ?? [];
  const totalQuarantined = exceptionBreakdown.reduce((sum, item) => sum + item.count, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-on-surface">
            Portfolio &amp; Liquidity
          </h1>
        </div>
        <Link
          href={ROUTES.INGESTION}
          className="min-h-11 inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-container text-on-primary px-4 py-2.5 rounded-[12px] text-sm font-semibold transition-colors duration-150 ease-out"
        >
          <UploadCloud className="w-4 h-4" />
          <span>Upload email export</span>
        </Link>
      </div>

      <section
        aria-label="Portfolio summary"
        className="bg-surface-container-lowest border border-outline-variant rounded-[12px] overflow-hidden"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-[1.35fr_1fr_1fr_1fr]">
          {/* Primary focal metric: Estimated portfolio balance */}
          <div className="min-w-0 p-5 sm:p-6 flex flex-col justify-between gap-3 border-b border-outline-variant xl:border-b-0 sm:border-r">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-medium text-on-surface-variant">
                Estimated portfolio balance
              </p>
              <Link
                href={ROUTES.TRANSACTIONS}
                className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-primary-container transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded"
              >
                <span>Ledger</span>
                <ArrowRight className="w-3 h-3" aria-hidden="true" />
              </Link>
            </div>
            <p
              className={`text-2xl sm:text-[26px] font-bold tracking-tight tabular-nums leading-tight break-words ${
                (data?.totalEstimatedBalance ?? 0) < 0 ? "text-error" : "text-on-surface"
              }`}
            >
              {formatCurrency(data?.totalEstimatedBalance ?? 0)}
            </p>
            <p className="text-xs text-on-surface-variant tabular-nums">
              {data?.verifiedTransactionCount ?? 0} verified transactions · WAT
            </p>
          </div>

          {/* Bank-reported balance & variance */}
          <div className="min-w-0 p-5 sm:p-6 flex flex-col justify-between gap-3 border-b border-outline-variant xl:border-b-0 xl:border-r">
            <p className="text-xs font-medium text-on-surface-variant">Bank-reported balance</p>
            <p className="text-xl font-bold tracking-tight tabular-nums leading-snug break-words text-on-surface">
              {data?.totalBankReportedBalance !== null &&
              data?.totalBankReportedBalance !== undefined
                ? formatCurrency(data.totalBankReportedBalance)
                : "No report yet"}
            </p>
            <div className="flex items-baseline justify-between gap-2 text-xs tabular-nums">
              <span className="text-on-surface-variant">Variance</span>
              {data?.totalVariance !== null && data?.totalVariance !== undefined ? (
                <span
                  className={`font-semibold ${
                    Math.abs(data.totalVariance) > 0 ? "text-error" : "text-success"
                  }`}
                >
                  {Math.abs(data.totalVariance) > 0
                    ? formatCurrency(data.totalVariance)
                    : "Matched"}
                </span>
              ) : (
                <span className="text-on-surface-variant">Awaiting report</span>
              )}
            </div>
          </div>

          {/* Net cash flow with inflows / outflows breakdown */}
          <div className="min-w-0 p-5 sm:p-6 flex flex-col justify-between gap-3 border-b border-outline-variant sm:border-b-0 sm:border-r">
            <p className="text-xs font-medium text-on-surface-variant">Net cash flow</p>
            <p
              className={`text-xl font-bold tracking-tight tabular-nums leading-snug break-words ${
                (data?.netCashFlow ?? 0) >= 0 ? "text-success" : "text-error"
              }`}
            >
              {formatCurrency(data?.netCashFlow ?? 0)}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs tabular-nums">
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="text-on-surface-variant">In</span>
                <span className="font-semibold text-success">
                  +{formatCurrency(data?.totalInflows ?? 0)}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                <span className="text-on-surface-variant">Out</span>
                <span className="font-semibold text-error">
                  -{formatCurrency(data?.totalOutflows ?? 0)}
                </span>
              </span>
            </div>
          </div>

          {/* Actionable risk flags & quarantine */}
          <div className="min-w-0 p-5 sm:p-6 flex flex-col justify-between gap-3">
            <p className="text-xs font-medium text-on-surface-variant">Exceptions &amp; alerts</p>
            <div className="space-y-2">
              <Link
                href={ROUTES.ALERTS}
                className="group flex items-center justify-between gap-2 text-sm rounded-[6px] -mx-1.5 px-1.5 py-0.5 hover:bg-surface-container-low transition-colors focus-visible:outline-2 focus-visible:outline-primary"
              >
                <span className="text-on-surface-variant group-hover:text-on-surface transition-colors">
                  Open risk alerts
                </span>
                <span
                  className={`font-bold tabular-nums ${
                    (data?.openAlertsCount ?? 0) > 0 ? "text-error" : "text-on-surface"
                  }`}
                >
                  {data?.openAlertsCount ?? 0}
                </span>
              </Link>
              <Link
                href={ROUTES.QUARANTINE}
                className="group flex items-center justify-between gap-2 text-sm rounded-[6px] -mx-1.5 px-1.5 py-0.5 hover:bg-surface-container-low transition-colors focus-visible:outline-2 focus-visible:outline-primary"
              >
                <span className="text-on-surface-variant group-hover:text-on-surface transition-colors">
                  Quarantined emails
                </span>
                <span
                  className={`font-bold tabular-nums ${
                    (data?.openExceptionsCount ?? 0) > 0 ? "text-tertiary" : "text-on-surface"
                  }`}
                >
                  {data?.openExceptionsCount ?? 0}
                </span>
              </Link>
            </div>
            <p className="text-xs text-on-surface-variant">Excluded from posted balances</p>
          </div>
        </div>
      </section>

      {/* Per-account cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-on-surface">Monitored accounts</h2>
          <Link
            href={ROUTES.ACCOUNTS}
            className="text-sm font-semibold text-primary hover:text-primary-container transition-colors"
          >
            View all
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {(data?.accounts ?? []).slice(0, 2).map((account) => (
            <div
              key={account.id}
              className="min-w-0 bg-surface-container-lowest border border-outline-variant rounded-[16px] p-4 sm:p-6 space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-base font-semibold text-on-surface">{account.entityName}</h3>
                  <p className="text-xs text-on-surface-variant font-mono mt-0.5">
                    {account.bankName} ·{" "}
                    <span className="font-bold text-lime-600">{account.accountMask}</span>
                  </p>
                </div>
                <StatusBadge
                  status={
                    account.openAlertsCount > 0
                      ? "LOW_LIQUIDITY"
                      : account.variance !== null && Math.abs(account.variance) > 0
                        ? "VARIANCE"
                        : "MATCHED"
                  }
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="min-w-0">
                  <p className="text-xs text-on-surface-variant">Estimated balance</p>
                  <p className="text-lg sm:text-xl font-bold tabular-nums text-on-surface mt-1 break-words">
                    {formatCurrency(account.estimatedBalance)}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-on-surface-variant">Bank-reported balance</p>
                  <p className="text-lg sm:text-xl font-bold tabular-nums text-on-surface mt-1 break-words">
                    {account.bankReportedBalance !== null
                      ? formatCurrency(account.bankReportedBalance)
                      : "—"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-outline-variant text-xs">
                <div className="min-w-0">
                  <p className="text-on-surface-variant">Opening</p>
                  <p className="font-semibold tabular-nums text-on-surface mt-0.5 break-words">
                    {formatCurrency(account.openingBalance)}
                  </p>
                </div>
                <div className="min-w-0">
                  <p className="text-on-surface-variant">Floor</p>
                  <p className="font-semibold tabular-nums text-on-surface mt-0.5 break-words">
                    {formatCurrency(account.liquidityFloor)}
                  </p>
                </div>
                <div>
                  <p className="text-on-surface-variant">Headroom</p>
                  <p
                    className={`font-semibold tabular-nums mt-0.5 ${
                      account.headroom < 0 ? "text-error" : "text-success"
                    }`}
                  >
                    {formatCurrency(account.headroom)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-xs text-on-surface-variant">
                  {account.openAlertsCount} open alerts
                </span>
                <Link
                  href={`${ROUTES.ACCOUNTS}/${account.id}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-container transition-colors"
                >
                  <span>Inspect ledger</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Quarantine breakdown */}
      <section
        aria-label="Data-quality quarantine summary"
        className="bg-surface-container-lowest border border-outline-variant rounded-[12px] overflow-hidden"
      >
        <div className="px-5 py-4 border-b border-outline-variant flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-semibold text-on-surface">Data quality quarantine</h2>
            {totalQuarantined > 0 ? (
              <span className="text-xs font-semibold tabular-nums text-tertiary">
                {totalQuarantined} open
              </span>
            ) : null}
          </div>
          <Link
            href={ROUTES.QUARANTINE}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:text-primary-container transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary rounded"
          >
            <span>Open queue</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        {exceptionBreakdown.length === 0 ? (
          <p className="px-5 py-6 text-sm text-on-surface-variant">
            No open quarantine exceptions. Upload an export to begin ingestion.
          </p>
        ) : (
          <div>
            {totalQuarantined > 0 ? (
              <div
                className="px-5 pt-4 pb-3 border-b border-outline-variant bg-surface-container-low/40"
                aria-hidden="true"
              >
                <div className="flex h-1.5 w-full overflow-hidden rounded-[3px] bg-surface-container-high gap-px">
                  {exceptionBreakdown
                    .filter((item) => item.count > 0)
                    .map((item) => {
                      const meta = EXCEPTION_CATEGORY_META[item.category];
                      const pct = (item.count / totalQuarantined) * 100;
                      return (
                        <div
                          key={item.category}
                          style={{ width: `${pct}%` }}
                          className={meta?.barClass ?? "bg-outline"}
                        />
                      );
                    })}
                </div>
              </div>
            ) : null}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5">
              {exceptionBreakdown.map((item, idx) => {
                const meta = EXCEPTION_CATEGORY_META[item.category];
                const share =
                  totalQuarantined > 0 ? Math.round((item.count / totalQuarantined) * 100) : 0;
                const isLast = idx === exceptionBreakdown.length - 1;

                return (
                  <Link
                    key={item.category}
                    href={ROUTES.QUARANTINE}
                    className={`group min-w-0 p-4 sm:p-5 flex flex-col justify-between gap-2 hover:bg-surface-container-low/70 transition-colors focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-primary ${
                      !isLast ? "border-b border-outline-variant lg:border-b-0 lg:border-r" : ""
                    } ${idx % 2 === 0 ? "sm:max-lg:border-r" : ""}`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`w-2 h-2 shrink-0 rounded-[2px] ${meta?.barClass ?? "bg-outline"}`}
                        aria-hidden="true"
                      />
                      <p className="text-xs font-medium text-on-surface-variant group-hover:text-on-surface transition-colors truncate">
                        {EXCEPTION_CATEGORY_LABELS[item.category] ?? item.category}
                      </p>
                    </div>

                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-xl font-bold tabular-nums text-on-surface">{item.count}</p>
                      <span className="text-xs tabular-nums text-on-surface-variant">{share}%</span>
                    </div>

                    <p className="text-[11px] text-on-surface-variant truncate">
                      {meta?.hint ?? "Pending review"}
                    </p>
                  </Link>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* Historical cash flow trends */}
      <section className="bg-surface-container-lowest border border-outline-variant rounded-[16px] p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold text-on-surface">
              Historical cash flow trends (WAT · Last 14 days)
            </h2>
            <button
              type="button"
              onClick={() => setTrendSort((prev) => (prev === "desc" ? "asc" : "desc"))}
              title={
                trendSort === "desc"
                  ? "Showing newest first (click for oldest first)"
                  : "Showing oldest first (click for newest first)"
              }
              aria-label={
                trendSort === "desc" ? "Sort trends oldest first" : "Sort trends newest first"
              }
              className={`h-8 w-8 inline-flex items-center justify-center rounded-md transition-colors cursor-pointer ${
                trendSort === "asc"
                  ? "text-primary"
                  : "text-on-surface-variant hover:text-on-surface"
              }`}
            >
              <ArrowUpDown className="w-4 h-4" />
            </button>
          </div>
          <div className="flex items-center gap-4 text-xs text-on-surface-variant">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-success" aria-hidden="true" />
              Inflows
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-error" aria-hidden="true" />
              Outflows
            </span>
          </div>
        </div>

        {(data?.dailyTrends ?? []).length === 0 ? (
          <p className="text-sm text-on-surface-variant">
            No transaction history yet. Upload an export to view daily cash flow trends.
          </p>
        ) : (
          (() => {
            const rawTrends = data?.dailyTrends ?? [];
            const trends = trendSort === "desc" ? [...rawTrends].reverse() : rawTrends;
            const maxVolume = Math.max(1, ...trends.map((d) => Math.max(d.inflows, d.outflows)));
            return (
              <div className="divide-y divide-outline-variant">
                {trends.map((day) => {
                  const inflowPct = Math.round((day.inflows / maxVolume) * 100);
                  const outflowPct = Math.round((day.outflows / maxVolume) * 100);
                  return (
                    <div
                      key={day.dateWat}
                      className="py-3 grid grid-cols-1 md:grid-cols-12 items-center gap-3 text-xs"
                    >
                      <span className="md:col-span-2 font-mono text-on-surface-variant">
                        {day.dateWat}
                      </span>
                      <div className="md:col-span-5 space-y-1.5">
                        <div className="h-2 rounded-xs bg-surface-container-low overflow-hidden">
                          <div className="h-full bg-success" style={{ width: `${inflowPct}%` }} />
                        </div>
                        <div className="h-2 rounded-xs bg-surface-container-low overflow-hidden">
                          <div className="h-full bg-error" style={{ width: `${outflowPct}%` }} />
                        </div>
                      </div>
                      <div className="md:col-span-5 flex flex-wrap items-center justify-between md:justify-end gap-x-4 gap-y-1 tabular-nums">
                        <span className="text-success font-medium">
                          +{formatCurrency(day.inflows)}
                        </span>
                        <span className="text-error font-medium">
                          -{formatCurrency(day.outflows)}
                        </span>
                        <span
                          className={`font-semibold md:min-w-[110px] md:text-right ${
                            day.netCashFlow >= 0 ? "text-on-surface" : "text-error"
                          }`}
                        >
                          Net {formatCurrency(day.netCashFlow)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            );
          })()
        )}
      </section>
    </div>
  );
}
