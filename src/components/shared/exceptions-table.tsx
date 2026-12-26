"use client";

import { DataTableToolbar } from "@/components/shared/data-table-toolbar";
import { PortalLoadingState } from "@/components/shared/portal-loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { TablePagination } from "@/components/shared/table-pagination";
import { EXCEPTION_CATEGORIES, EXCEPTION_CATEGORY_LABELS, TABLE_CONFIG } from "@/constants";
import type { ExceptionsTableProps, SortOrder } from "@/types";
import { truncateWithEllipsis } from "@/utils/text";
import { ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";

export function ExceptionsTable({
  items,
  selectedId,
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
  const [page, setPage] = useState(1);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = items.filter((item) => {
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
  }, [items, searchQuery, sortOrder]);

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
    <div className="overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest shadow-card">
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
        onRefresh={onRefresh}
        onReset={() => {
          setSearchQuery("");
          onCategoryChange("");
          onStatusChange("OPEN");
          setSortOrder("desc");
          setPage(1);
        }}
      />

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
        <div className="divide-y divide-outline-variant">
          {visibleRows.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item)}
              className={`w-full text-left p-4 cursor-pointer transition-colors ${
                selectedId === item.id
                  ? "bg-surface-container-low"
                  : "hover:bg-surface-container-low/50"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <p className="text-sm font-semibold text-on-surface">
                    {truncateWithEllipsis(item.email.subject, TABLE_CONFIG.MAX_NARRATION_LENGTH)}
                  </p>
                  <p className="text-xs text-on-surface-variant">{item.reason}</p>
                  <p className="text-xs font-mono text-outline">{item.email.sentAtWat}</p>
                </div>
                <StatusBadge status={item.category} />
              </div>
            </button>
          ))}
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
