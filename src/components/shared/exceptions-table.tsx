"use client";

import { DataTableToolbar } from "@/components/shared/data-table-toolbar";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { HighlightedMaskText } from "@/components/shared/highlighted-mask-text";
import { PortalLoadingState } from "@/components/shared/portal-loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { TablePagination } from "@/components/shared/table-pagination";
import { EXCEPTION_CATEGORIES, EXCEPTION_CATEGORY_LABELS, TABLE_CONFIG } from "@/constants";
import type { ExceptionsTableProps, SortOrder } from "@/types";
import { isWithinWatDateRange } from "@/utils/date";
import { truncateWithEllipsis } from "@/utils/text";
import { ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";

export function ExceptionsTable({
  items,
  selectedId,
  selectedIds,
  onToggleSelect,
  onToggleSelectAll,
  onBulkDismiss,
  onClearSelection,
  isBulkDismissing = false,
  isLoading = false,
  categoryFilter,
  statusFilter,
  onCategoryChange,
  onStatusChange,
  onSelect,
  onRefresh,
}: ExceptionsTableProps) {
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = items.filter((item) => {
      if (!isWithinWatDateRange(item.email.sentAtWat, dateFrom, dateTo)) return false;
      if (!q) return true;
      return (
        item.email.subject.toLowerCase().includes(q) ||
        item.reason.toLowerCase().includes(q) ||
        item.email.fromAddress.toLowerCase().includes(q)
      );
    });

    if (sortOrder === "asc") {
      return [...filtered].reverse();
    }
    return filtered;
  }, [items, searchQuery, dateFrom, dateTo, sortOrder]);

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
    return <PortalLoadingState variant="register" label="Loading quarantine queue..." />;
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
        searchPlaceholder="Search subject, reason, sender..."
        filters={[
          {
            id: "exception-category",
            ariaLabel: "Filter by exception category",
            value: categoryFilter,
            onChange: (val) => {
              onCategoryChange(val);
              setPage(1);
            },
            options: [
              { label: "All categories", value: "" },
              ...EXCEPTION_CATEGORIES.map((cat) => ({
                label: EXCEPTION_CATEGORY_LABELS[cat] ?? cat,
                value: cat,
              })),
            ],
          },
          {
            id: "exception-status",
            ariaLabel: "Filter by exception status",
            value: statusFilter,
            onChange: (val) => {
              onStatusChange(val);
              setPage(1);
            },
            options: [
              { label: "Open", value: "OPEN" },
              { label: "Resolved", value: "RESOLVED" },
              { label: "Dismissed", value: "DISMISSED" },
              { label: "All statuses", value: "" },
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
          onCategoryChange("");
          onStatusChange("OPEN");
          setDateFrom("");
          setDateTo("");
          setSortOrder("desc");
          setPage(1);
        }}
      />

      {onToggleSelectAll && visibleRows.some((item) => item.status === "OPEN")
        ? (() => {
            const openVisibleIds = visibleRows
              .filter((item) => item.status === "OPEN")
              .map((item) => item.id);
            const allOpenSelected =
              openVisibleIds.length > 0 && openVisibleIds.every((id) => selectedIds?.has(id));
            const selectedCount = selectedIds?.size ?? 0;

            return (
              <div className="border-b border-outline-variant bg-surface-container-low/60 px-4 py-2 flex flex-wrap items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2.5 text-xs text-on-surface-variant cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={allOpenSelected}
                    onChange={(e) => onToggleSelectAll(openVisibleIds, e.target.checked)}
                    className="h-4 w-4 rounded border-outline-variant accent-primary cursor-pointer"
                  />
                  <span>
                    {selectedCount > 0
                      ? `${selectedCount} selected`
                      : `Select all open on page (${openVisibleIds.length})`}
                  </span>
                </label>

                {selectedCount > 0 ? (
                  <div className="flex items-center gap-2">
                    {onClearSelection ? (
                      <button
                        type="button"
                        onClick={onClearSelection}
                        className="h-8 px-2.5 rounded-md text-xs font-medium text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors cursor-pointer"
                      >
                        Clear
                      </button>
                    ) : null}
                    {onBulkDismiss ? (
                      <button
                        type="button"
                        disabled={isBulkDismissing}
                        onClick={onBulkDismiss}
                        className="h-8 px-3 rounded-md bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {isBulkDismissing ? "Dismissing..." : `Dismiss selected (${selectedCount})`}
                      </button>
                    ) : null}
                  </div>
                ) : null}
              </div>
            );
          })()
        : null}

      {visibleRows.length === 0 ? (
        <div className="py-12 px-6 flex flex-col items-center justify-center text-center">
          <div className="w-10 h-10 rounded-lg bg-surface-container-low border border-outline-variant flex items-center justify-center text-on-surface-variant mb-3">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-on-surface">No exceptions in this view</p>
          <p className="text-xs text-on-surface-variant mt-1 max-w-sm leading-relaxed">
            No quarantined emails match the current category or status filter.
          </p>
          {categoryFilter || statusFilter || searchQuery ? (
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                onCategoryChange("");
                onStatusChange("");
                setPage(1);
              }}
              className="mt-4 h-8 px-3 rounded-md border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-xs font-semibold text-on-surface cursor-pointer"
            >
              Show all exceptions
            </button>
          ) : null}
        </div>
      ) : (
        <div className="divide-y divide-outline-variant max-h-[calc(100vh-15rem)] overflow-y-auto no-scrollbar">
          {visibleRows.map((item, index) => {
            const isSelected = selectedId === item.id;
            const isChecked = selectedIds?.has(item.id) ?? false;
            const rowNumber = (safePage - 1) * TABLE_CONFIG.DEFAULT_PAGE_SIZE + index + 1;
            return (
              <div
                key={item.id}
                className={`flex items-start transition-colors border-l-2 ${
                  isSelected
                    ? "border-l-primary bg-secondary-container/35"
                    : "border-l-transparent hover:bg-surface-container-low/60"
                }`}
              >
                {onToggleSelect ? (
                  <div className="pl-4 pt-3.5 shrink-0">
                    {item.status === "OPEN" ? (
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => onToggleSelect(item.id)}
                        aria-label={`Select ${item.email.subject}`}
                        className="h-4 w-4 rounded border-outline-variant accent-primary cursor-pointer"
                      />
                    ) : (
                      <span className="block w-4" aria-hidden="true" />
                    )}
                  </div>
                ) : null}
                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  className={`flex-1 min-w-0 text-left py-3 pr-4 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/50 ${
                    onToggleSelect ? "pl-3" : "pl-4"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      <span className="text-[11px] font-mono tabular-nums text-on-surface-variant pt-0.5 w-5 shrink-0">
                        {rowNumber}
                      </span>
                      <div className="space-y-1 min-w-0">
                        <p className="text-sm font-semibold text-on-surface leading-snug truncate">
                          <HighlightedMaskText
                            text={truncateWithEllipsis(
                              item.email.subject,
                              TABLE_CONFIG.MAX_NARRATION_LENGTH,
                            )}
                          />
                        </p>
                        <p className="text-xs text-on-surface-variant truncate">{item.reason}</p>
                        <p className="text-[11px] font-mono text-on-surface-variant/80 truncate">
                          {item.email.sentAtWat} · {item.email.fromAddress}
                        </p>
                      </div>
                    </div>
                    <div className="shrink-0 pt-0.5">
                      <StatusBadge status={item.category} />
                    </div>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      )}

      <TablePagination
        page={safePage}
        totalPages={totalPages}
        totalItems={filteredAndSorted.length}
        itemLabel="items"
        onPageChange={setPage}
      />
    </div>
  );
}
