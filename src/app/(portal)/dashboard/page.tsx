"use client";

import { MetricCard } from "@/components/shared/metric-card";
import { PortalLoadingState } from "@/components/shared/portal-loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { EXCEPTION_CATEGORY_LABELS, ROUTES } from "@/constants";
import { usePortfolioSummary } from "@/hooks/useTreasury";
import type { SortOrder } from "@/types";
import { formatCurrency } from "@/utils/currency";
import { ArrowRight, ArrowUpDown, UploadCloud } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function DashboardOverviewPage() {
  const { data, isLoading } = usePortfolioSummary();
  const [trendSort, setTrendSort] = useState<SortOrder>("desc");

  if (isLoading) {
    return <PortalLoadingState variant="dashboard" label="Loading portfolio liquidity..." />;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-on-surface">Portfolio &amp; liquidity</h1>
        </div>
        <Link
          href={ROUTES.INGESTION}
          className="min-h-11 inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-container text-on-primary px-4 py-2.5 rounded-[12px] text-sm font-semibold transition-colors duration-150 ease-out"
        >
          <UploadCloud className="w-4 h-4" />
          <span>Upload email export</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-4">
        <MetricCard
          label="Estimated portfolio balance"
          value={formatCurrency(data?.totalEstimatedBalance ?? 0)}
          subtext={`${data?.verifiedTransactionCount ?? 0} verified transactions`}
        />
        <MetricCard
          label="Bank-reported balance"
          value={
            data?.totalBankReportedBalance !== null && data?.totalBankReportedBalance !== undefined
              ? formatCurrency(data.totalBankReportedBalance)
              : "No report yet"
          }
          subtext={
            data?.totalVariance !== null && data?.totalVariance !== undefined
              ? `Variance: ${formatCurrency(data.totalVariance)}`
              : "Awaiting alert balance"
          }
          tone={data?.totalVariance && Math.abs(data.totalVariance) > 0 ? "error" : "default"}
        />
        <MetricCard
          label="Total inflows / outflows"
          value={formatCurrency(data?.netCashFlow ?? 0)}
          subtext={
            <span className="inline-flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
              <span className="whitespace-nowrap">+{formatCurrency(data?.totalInflows ?? 0)}</span>
              <span aria-hidden="true">/</span>
              <span className="whitespace-nowrap">-{formatCurrency(data?.totalOutflows ?? 0)}</span>
            </span>
          }
          tone={(data?.netCashFlow ?? 0) >= 0 ? "success" : "error"}
        />
        <MetricCard
          label="Active risk flags & quarantine"
          value={`${data?.openAlertsCount ?? 0} alerts · ${data?.openExceptionsCount ?? 0} quarantined`}
          subtext="Quarantined items excluded from balances"
          tone={(data?.openAlertsCount ?? 0) > 0 ? "error" : "default"}
        />
      </div>

      {/* Per-account cards */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-on-surface">Monitored accounts</h2>
          <Link
            href={ROUTES.ACCOUNTS}
            className="text-sm font-semibold text-primary hover:underline"
          >
            View all
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {(data?.accounts ?? []).slice(0, 2).map((account) => (
            <div
              key={account.id}
              className="bg-surface-container-lowest border border-outline-variant rounded-[16px] p-6 space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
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

              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <p className="text-xs text-on-surface-variant">Estimated balance</p>
                  <p className="text-xl font-bold tabular-nums text-on-surface mt-1">
                    {formatCurrency(account.estimatedBalance)}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-on-surface-variant">Bank-reported balance</p>
                  <p className="text-xl font-bold tabular-nums text-on-surface mt-1">
                    {account.bankReportedBalance !== null
                      ? formatCurrency(account.bankReportedBalance)
                      : "—"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-4 border-t border-outline-variant text-xs">
                <div>
                  <p className="text-on-surface-variant">Opening</p>
                  <p className="font-semibold tabular-nums text-on-surface mt-0.5">
                    {formatCurrency(account.openingBalance)}
                  </p>
                </div>
                <div>
                  <p className="text-on-surface-variant">Floor</p>
                  <p className="font-semibold tabular-nums text-on-surface mt-0.5">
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
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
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
      <section className="bg-surface-container-lowest border border-outline-variant rounded-[16px] p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-semibold text-on-surface">
              Data-quality quarantine summary
            </h2>
            <p className="text-xs text-on-surface-variant mt-0.5">
              Exceptions isolated from posted balances pending operator review.
            </p>
          </div>
          <Link
            href={ROUTES.QUARANTINE}
            className="text-sm font-semibold text-primary hover:underline"
          >
            Open queue
          </Link>
        </div>

        {(data?.exceptionBreakdown ?? []).length === 0 ? (
          <p className="text-sm text-on-surface-variant">
            No open quarantine exceptions. Upload an export to begin ingestion.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {(data?.exceptionBreakdown ?? []).map((item) => (
              <div
                key={item.category}
                className="bg-surface-container-low border border-outline-variant rounded-[12px] p-3.5"
              >
                <p className="text-xs text-on-surface-variant">
                  {EXCEPTION_CATEGORY_LABELS[item.category] ?? item.category}
                </p>
                <p className="text-lg font-bold tabular-nums text-on-surface mt-1">{item.count}</p>
              </div>
            ))}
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
                          className={`font-semibold min-w-[110px] text-right ${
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
