"use client";

import { DataTableToolbar } from "@/components/shared/data-table-toolbar";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { PortalLoadingState } from "@/components/shared/portal-loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { TablePagination } from "@/components/shared/table-pagination";
import { ALERT_STATUS_OPTIONS, TABLE_CONFIG } from "@/constants";
import type { AlertsTableProps, SortOrder } from "@/types";
import { formatCurrency } from "@/utils/currency";
import { isWithinWatDateRange } from "@/utils/date";
import { truncateWithEllipsis } from "@/utils/text";
import { CheckCircle2, Eye } from "lucide-react";
import { useMemo, useState } from "react";

export function AlertsTable({
  alerts,
  isLoading = false,
  statusFilter,
  ruleFilter,
  onStatusChange,
  onRuleChange,
  onInspectSource,
  onAcknowledge,
  onResolve,
  isMutating = false,
  onRefresh,
}: AlertsTableProps) {
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [searchQuery, setSearchQuery] = useState("");
  const [accountStatusFilter, setAccountStatusFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = alerts.filter((a) => {
      if (accountStatusFilter === "DELETED" && !a.accountIsDeleted) return false;
      if (accountStatusFilter === "ACTIVE" && a.accountIsDeleted) return false;
      if (!isWithinWatDateRange(a.triggeredAtUtc, dateFrom, dateTo)) return false;
      if (!q) return true;
      return (
        a.message.toLowerCase().includes(q) ||
        a.accountName.toLowerCase().includes(q) ||
        (a.transactionReference ?? "").toLowerCase().includes(q)
      );
    });

    if (sortOrder === "asc") {
      return [...filtered].reverse();
    }
    return filtered;
  }, [alerts, searchQuery, accountStatusFilter, dateFrom, dateTo, sortOrder]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSorted.length / TABLE_CONFIG.DEFAULT_PAGE_SIZE),
  );
  const safePage = Math.min(page, totalPages);
  const visibleRows = filteredAndSorted.slice(
    (safePage - 1) * TABLE_CONFIG.DEFAULT_PAGE_SIZE,
    safePage * TABLE_CONFIG.DEFAULT_PAGE_SIZE,
  );

  if (isLoading) {
    return <PortalLoadingState variant="register" label="Loading risk alerts..." />;
  }

  return (
    <div className="rounded-lg border border-outline-variant bg-surface-container-lowest shadow-card">
      <DataTableToolbar
        sortOrder={sortOrder}
        onToggleSort={() => setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"))}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          setPage(1);
        }}
        searchPlaceholder="Search alert message, account, reference..."
        filters={[
          {
            id: "alert-status-filter",
            ariaLabel: "Filter by alert status",
            value: statusFilter,
            onChange: (val) => {
              onStatusChange(val);
              setPage(1);
            },
            options: [
              { label: "All statuses", value: "" },
              ...ALERT_STATUS_OPTIONS.map((opt) => ({ label: opt, value: opt })),
            ],
          },
          {
            id: "alert-rule-filter",
            ariaLabel: "Filter by risk rule",
            value: ruleFilter,
            onChange: (val) => {
              onRuleChange(val);
              setPage(1);
            },
            options: [
              { label: "All rules", value: "" },
              { label: "Low liquidity", value: "LOW_LIQUIDITY" },
              { label: "Large outgoing", value: "LARGE_OUTGOING_TRANSFER" },
            ],
          },
          {
            id: "alert-account-status",
            ariaLabel: "Filter by account status",
            value: accountStatusFilter,
            onChange: (val) => {
              setAccountStatusFilter(val);
              setPage(1);
            },
            options: [
              { label: "All accounts", value: "" },
              { label: "Active accounts", value: "ACTIVE" },
              { label: "Deleted accounts", value: "DELETED" },
            ],
          },
        ]}
        extraControls={
          <DateRangePicker
            from={dateFrom}
            to={dateTo}
            onApply={(nextFrom, nextTo) => {
              setDateFrom(nextFrom);
              setDateTo(nextTo);
              setPage(1);
            }}
          />
        }
        onRefresh={onRefresh}
        onReset={() => {
          setSearchQuery("");
          onStatusChange("OPEN");
          onRuleChange("");
          setAccountStatusFilter("");
          setDateFrom("");
          setDateTo("");
          setSortOrder("desc");
          setPage(1);
        }}
      />

      {visibleRows.length === 0 ? (
        <div className="py-12 px-6 flex flex-col items-center justify-center text-center">
          <div className="w-10 h-10 rounded-lg bg-surface-container-low border border-outline-variant flex items-center justify-center text-on-surface-variant mb-3">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-on-surface">No risk alerts in this view</p>
          <p className="text-xs text-on-surface-variant mt-1 max-w-sm leading-relaxed">
            No liquidity floor or large outgoing transfer alerts match the selected filter.
          </p>
          {statusFilter || ruleFilter || searchQuery ? (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                onStatusChange("");
                onRuleChange("");
                setPage(1);
              }}
              className="mt-4 h-8 px-3 rounded-md border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-xs font-semibold text-on-surface cursor-pointer"
            >
              Show all alerts
            </button>
          ) : null}
        </div>
      ) : (
        <div className="divide-y divide-outline-variant">
          {visibleRows.map((alert) => (
            <div
              key={alert.id}
              className="p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-surface-container-low/40"
            >
              <div className="space-y-2 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={alert.ruleType} />
                  <StatusBadge status={alert.status} />
                  <span className="text-xs font-mono text-on-surface-variant">
                    {alert.triggeredAtWat}
                  </span>
                </div>
                <p className="text-sm font-semibold text-on-surface">
                  {truncateWithEllipsis(alert.message, 120)}
                </p>
                <p className="text-xs text-on-surface-variant tabular-nums">
                  Observed:{" "}
                  <strong className="text-on-surface">{formatCurrency(alert.observedValue)}</strong>{" "}
                  · Threshold:{" "}
                  <strong className="text-on-surface">
                    {formatCurrency(alert.thresholdValue)}
                  </strong>
                </p>
                {alert.operatorNote ? (
                  <p className="text-xs text-on-surface bg-surface-container-low border border-outline-variant rounded-md px-2.5 py-1.5">
                    <span className="font-semibold text-on-surface-variant">Observation: </span>
                    {alert.operatorNote}
                  </p>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {alert.transactionId ? (
                  <button
                    type="button"
                    onClick={() => onInspectSource(alert.transactionId ?? "")}
                    className="h-9 inline-flex items-center gap-1.5 px-3 rounded-md border border-outline-variant text-xs font-semibold hover:bg-surface-container-low cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>{alert.transactionReference ?? "Source"}</span>
                  </button>
                ) : null}

                {alert.status === "OPEN" ? (
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => onAcknowledge(alert.id)}
                    className="h-9 px-3 rounded-md border border-outline-variant text-xs font-semibold hover:bg-surface-container-low cursor-pointer disabled:opacity-50"
                  >
                    Acknowledge
                  </button>
                ) : null}

                {alert.status !== "RESOLVED" ? (
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => onResolve(alert.id)}
                    className="h-9 px-3 rounded-md bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold cursor-pointer disabled:opacity-50"
                  >
                    Resolve
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}

      <TablePagination
        page={safePage}
        totalPages={totalPages}
        totalItems={filteredAndSorted.length}
        itemLabel="alerts"
        onPageChange={setPage}
      />
    </div>
  );
}
