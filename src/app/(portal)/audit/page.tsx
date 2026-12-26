"use client";

import { DataTableToolbar } from "@/components/shared/data-table-toolbar";
import { DateRangePicker } from "@/components/shared/date-range-picker";
import { PortalLoadingState } from "@/components/shared/portal-loading-state";
import { StatusBadge } from "@/components/shared/status-badge";
import { TablePagination } from "@/components/shared/table-pagination";
import { TABLE_CONFIG } from "@/constants";
import { useAuditLogs } from "@/hooks/useTreasury";
import type { SortOrder } from "@/types";
import { truncateWithEllipsis } from "@/utils/text";
import { ClipboardList } from "lucide-react";
import { useMemo, useState } from "react";

const AUDIT_ACTION_FILTERS = [
  { label: "All actions", value: "" },
  { label: "User Sign Up", value: "USER_SIGNUP" },
  { label: "User First Login", value: "USER_FIRST_LOGIN" },
  { label: "Profile Updated", value: "USER_PROFILE_UPDATED" },
  { label: "Password Changed", value: "USER_PASSWORD_CHANGED" },
  { label: "Account Created", value: "ACCOUNT_CREATED" },
  { label: "Account Updated", value: "ACCOUNT_UPDATED" },
  { label: "Account Deleted", value: "ACCOUNT_DELETED" },
  { label: "Ingestion Completed", value: "INGESTION_COMPLETED" },
  { label: "Exception Reprocessed", value: "EXCEPTION_REPROCESSED" },
  { label: "Exception Dismissed", value: "EXCEPTION_DISMISSED" },
  { label: "Alert Acknowledged", value: "ALERT_ACKNOWLEDGED" },
  { label: "Alert Resolved", value: "ALERT_RESOLVED" },
] as const;

export default function AuditLogPage() {
  const [actionFilter, setActionFilter] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, refetch } = useAuditLogs({
    page,
    pageSize: TABLE_CONFIG.DEFAULT_PAGE_SIZE,
    action: actionFilter || undefined,
    dateFrom: dateFrom || undefined,
    dateTo: dateTo || undefined,
    search: searchQuery.trim() || undefined,
    sort: sortOrder,
  });

  const visibleRows = useMemo(() => data?.items ?? [], [data]);
  const totalPages = data?.totalPages ?? 1;
  const totalItems = data?.total ?? 0;
  const safePage = Math.min(page, totalPages);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-on-surface">Audit Log</h1>
      </div>

      {isLoading ? (
        <PortalLoadingState variant="register" label="Loading audit trail..." />
      ) : (
        <div className="rounded-lg border border-outline-variant bg-surface-container-lowest shadow-card">
          <DataTableToolbar
            sortOrder={sortOrder}
            onToggleSort={() => setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"))}
            searchQuery={searchQuery}
            onSearchChange={(q) => {
              setSearchQuery(q);
              setPage(1);
            }}
            searchPlaceholder="Search action, actor, entity..."
            filters={[
              {
                id: "audit-action-filter",
                ariaLabel: "Filter by audit action",
                value: actionFilter,
                onChange: (val) => {
                  setActionFilter(val);
                  setPage(1);
                },
                options: [...AUDIT_ACTION_FILTERS],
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
            onRefresh={async () => {
              await refetch();
            }}
            onReset={() => {
              setSearchQuery("");
              setActionFilter("");
              setDateFrom("");
              setDateTo("");
              setSortOrder("desc");
              setPage(1);
            }}
          />

          {visibleRows.length === 0 ? (
            <div className="py-12 px-6 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 rounded-lg bg-surface-container-low border border-outline-variant flex items-center justify-center text-on-surface-variant mb-3">
                <ClipboardList className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-on-surface">No audit events in this view</p>
              <p className="text-xs text-on-surface-variant mt-1 max-w-sm leading-relaxed">
                Actions such as logins, account updates, deletions, uploads, and alert resolutions
                appear here automatically.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto no-scrollbar">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-container-low text-on-surface-variant border-b border-outline-variant">
                  <tr>
                    <th className="px-4 py-3 font-semibold w-12">#</th>
                    <th className="px-4 py-3 font-semibold">Time (WAT)</th>
                    <th className="px-4 py-3 font-semibold">Action</th>
                    <th className="px-4 py-3 font-semibold">Actor</th>
                    <th className="hidden md:table-cell px-4 py-3 font-semibold">Entity</th>
                    <th className="hidden md:table-cell px-4 py-3 font-semibold">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant">
                  {visibleRows.map((log, index) => {
                    const rowNumber = (safePage - 1) * TABLE_CONFIG.DEFAULT_PAGE_SIZE + index + 1;
                    const detailText = log.metadataJson
                      ? JSON.stringify(log.metadataJson)
                      : log.entityId;
                    return (
                      <tr key={log.id} className="hover:bg-surface-container-low/60">
                        <td className="px-4 py-3 font-mono tabular-nums text-on-surface-variant whitespace-nowrap">
                          {rowNumber}
                        </td>
                        <td className="px-4 py-3 font-mono text-on-surface-variant whitespace-nowrap">
                          {log.createdAtWat}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <StatusBadge status={log.action} />
                        </td>
                        <td className="px-4 py-3 text-on-surface">{log.actorEmail ?? "System"}</td>
                        <td className="hidden md:table-cell px-4 py-3 font-mono text-on-surface-variant whitespace-nowrap">
                          {log.entityType}
                        </td>
                        <td
                          title={detailText}
                          className="hidden md:table-cell px-4 py-3 font-mono text-on-surface-variant whitespace-nowrap"
                        >
                          {truncateWithEllipsis(detailText, TABLE_CONFIG.MAX_NARRATION_LENGTH)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          <TablePagination
            page={safePage}
            totalPages={totalPages}
            totalItems={totalItems}
            itemLabel="events"
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
}
