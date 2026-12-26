"use client";

import { DataTableToolbar } from "@/components/shared/data-table-toolbar";
import { PortalLoadingState } from "@/components/shared/portal-loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { TablePagination } from "@/components/shared/table-pagination";
import { TABLE_CONFIG } from "@/constants";
import type { LedgerTableProps, SortOrder } from "@/types";
import { formatCurrency } from "@/utils/currency";
import { truncateWithEllipsis } from "@/utils/text";
import { Eye } from "lucide-react";
import { useMemo, useState } from "react";

export function LedgerTable({
  transactions,
  isLoading = false,
  maxVisibleRows,
  viewAllHref,
  onInspectSource,
  onRefresh,
}: LedgerTableProps) {
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [searchQuery, setSearchQuery] = useState("");
  const [directionFilter, setDirectionFilter] = useState("");
  const [page, setPage] = useState(1);

  const filteredAndSorted = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = transactions.filter((tx) => {
      if (directionFilter && tx.direction !== directionFilter) return false;
      if (!q) return true;
      return (
        tx.reference.toLowerCase().includes(q) ||
        tx.counterparty.toLowerCase().includes(q) ||
        tx.narration.toLowerCase().includes(q)
      );
    });

    if (sortOrder === "desc") {
      return [...filtered].reverse();
    }
    return filtered;
  }, [transactions, searchQuery, directionFilter, sortOrder]);

  const pageSize = maxVisibleRows ?? TABLE_CONFIG.DEFAULT_PAGE_SIZE;
  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize));
  const safePage = Math.min(page, totalPages);

  const visibleRows = filteredAndSorted.slice((safePage - 1) * pageSize, safePage * pageSize);

  const handleExportCsv = () => {
    const header = [
      "Time (WAT)",
      "Reference",
      "Direction",
      "Amount (NGN)",
      "Counterparty",
      "Narration",
      "Est. Running Balance",
      "Bank Reported Balance",
    ];
    const rows = filteredAndSorted.map((tx) => [
      `"${tx.transactionTimeWat}"`,
      `"${tx.reference}"`,
      tx.direction,
      tx.amount.toFixed(2),
      `"${tx.counterparty.replace(/"/g, '""')}"`,
      `"${tx.narration.replace(/"/g, '""')}"`,
      tx.estimatedRunningBalance.toFixed(2),
      tx.bankReportedBalance !== null ? tx.bankReportedBalance.toFixed(2) : "",
    ]);
    const csv = [header.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ark-treasury-ledger.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return <PortalLoadingState variant="register" label="Loading account ledger..." />;
  }

  return (
    <div className="overflow-hidden rounded-lg border border-outline-variant bg-surface-container-lowest shadow-card">
      <DataTableToolbar
        sortOrder={sortOrder}
        onToggleSort={() => setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"))}
        searchQuery={searchQuery}
        onSearchChange={(q) => {
          setSearchQuery(q);
          setPage(1);
        }}
        searchPlaceholder="Search reference, counterparty, narration..."
        filters={[
          {
            id: "ledger-direction",
            ariaLabel: "Filter by transaction direction",
            value: directionFilter,
            onChange: (val) => {
              setDirectionFilter(val);
              setPage(1);
            },
            options: [
              { label: "All directions", value: "" },
              { label: "Credits only", value: "CREDIT" },
              { label: "Debits only", value: "DEBIT" },
            ],
          },
        ]}
        viewAllHref={viewAllHref}
        onExport={filteredAndSorted.length > 0 ? handleExportCsv : undefined}
        onRefresh={onRefresh}
        onReset={() => {
          setSearchQuery("");
          setDirectionFilter("");
          setSortOrder("asc");
          setPage(1);
        }}
      />

      {visibleRows.length === 0 ? (
        <p className="p-6 text-sm text-on-surface-variant">
          No verified transactions match the current filter.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-surface-container-low text-on-surface-variant border-b border-outline-variant">
              <tr>
                <th className="px-4 py-3 font-semibold">Time (WAT)</th>
                <th className="px-4 py-3 font-semibold">Reference</th>
                <th className="px-4 py-3 font-semibold">Counterparty &amp; Narration</th>
                <th className="px-4 py-3 font-semibold">Type</th>
                <th className="px-4 py-3 font-semibold text-right">Amount</th>
                <th className="px-4 py-3 font-semibold text-right">Est. Running Bal</th>
                <th className="px-4 py-3 font-semibold text-right">Bank Reported</th>
                <th className="px-4 py-3 font-semibold text-right">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {visibleRows.map((tx) => (
                <tr
                  key={tx.id}
                  tabIndex={0}
                  onClick={() => onInspectSource(tx.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onInspectSource(tx.id);
                    }
                  }}
                  className="hover:bg-surface-container-low/60 cursor-pointer"
                >
                  <td className="px-4 py-3 font-mono text-on-surface-variant whitespace-nowrap">
                    {tx.transactionTimeWat}
                  </td>
                  <td className="px-4 py-3 font-mono font-semibold text-on-surface whitespace-nowrap">
                    {truncateWithEllipsis(tx.reference, TABLE_CONFIG.MAX_REFERENCE_LENGTH)}
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-semibold text-on-surface">
                      {truncateWithEllipsis(tx.counterparty, TABLE_CONFIG.MAX_COUNTERPARTY_LENGTH)}
                    </p>
                    <p className="text-on-surface-variant">
                      {truncateWithEllipsis(tx.narration, TABLE_CONFIG.MAX_NARRATION_LENGTH)}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={tx.direction} />
                  </td>
                  <td
                    className={`px-4 py-3 text-right tabular-nums font-bold whitespace-nowrap ${
                      tx.direction === "CREDIT" ? "text-success" : "text-error"
                    }`}
                  >
                    {tx.direction === "CREDIT" ? "+" : "-"}
                    {formatCurrency(tx.amount)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums font-bold text-on-surface whitespace-nowrap">
                    {formatCurrency(tx.estimatedRunningBalance)}
                  </td>
                  <td className="px-4 py-3 text-right tabular-nums text-on-surface-variant whitespace-nowrap">
                    {tx.bankReportedBalance !== null ? formatCurrency(tx.bankReportedBalance) : "—"}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      type="button"
                      aria-label={`Inspect source email for ${tx.reference}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onInspectSource(tx.id);
                      }}
                      className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-outline-variant hover:bg-surface-container-high cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <TablePagination
        page={safePage}
        totalPages={totalPages}
        totalItems={filteredAndSorted.length}
        itemLabel="records"
        onPageChange={setPage}
      />
    </div>
  );
}
