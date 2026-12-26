"use client";

import { LedgerTable } from "@/components/shared/ledger-table";
import { SourceEmailDrawer } from "@/components/shared/source-email-drawer";
import { ROUTES, TABLE_CONFIG } from "@/constants";
import { useAllTransactions } from "@/hooks/useTreasury";
import type { SortOrder } from "@/types";
import { Building2 } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function TransactionsPage() {
  const [txPage, setTxPage] = useState(1);
  const [txSort, setTxSort] = useState<SortOrder>("desc");
  const [txSearch, setTxSearch] = useState("");
  const [txDirection, setTxDirection] = useState("");
  const [txAccountStatus, setTxAccountStatus] = useState("");
  const [txDateFrom, setTxDateFrom] = useState("");
  const [txDateTo, setTxDateTo] = useState("");
  const [inspectTxId, setInspectTxId] = useState<string | null>(null);

  const { data, isLoading, refetch } = useAllTransactions({
    page: txPage,
    pageSize: TABLE_CONFIG.DEFAULT_PAGE_SIZE,
    sort: txSort,
    search: txSearch.trim() || undefined,
    direction: txDirection || undefined,
    accountStatus: txAccountStatus || undefined,
    dateFrom: txDateFrom || undefined,
    dateTo: txDateTo || undefined,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-on-surface">All Ledgers</h1>
        </div>

        <Link
          href={ROUTES.ACCOUNTS}
          className="min-h-11 inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-container text-on-primary px-4 py-2.5 rounded-[12px] text-sm font-semibold transition-colors"
        >
          <Building2 className="w-4 h-4" />
          <span>Manage Accounts</span>
        </Link>
      </div>

      <LedgerTable
        transactions={data?.items ?? []}
        isLoading={isLoading}
        onInspectSource={setInspectTxId}
        onRefresh={async () => {
          await refetch();
        }}
        serverPagination={{
          page: data?.page ?? txPage,
          totalPages: data?.totalPages ?? 1,
          totalItems: data?.total ?? 0,
          sortOrder: txSort,
          searchQuery: txSearch,
          directionFilter: txDirection,
          accountStatusFilter: txAccountStatus,
          dateFrom: txDateFrom,
          dateTo: txDateTo,
          onPageChange: setTxPage,
          onToggleSort: () => setTxSort((prev) => (prev === "desc" ? "asc" : "desc")),
          onSearchChange: (q) => {
            setTxSearch(q);
            setTxPage(1);
          },
          onDirectionChange: (val) => {
            setTxDirection(val);
            setTxPage(1);
          },
          onAccountStatusChange: (val) => {
            setTxAccountStatus(val);
            setTxPage(1);
          },
          onDateFromChange: (val) => {
            setTxDateFrom(val);
            setTxPage(1);
          },
          onDateToChange: (val) => {
            setTxDateTo(val);
            setTxPage(1);
          },
          onReset: () => {
            setTxSearch("");
            setTxDirection("");
            setTxAccountStatus("");
            setTxDateFrom("");
            setTxDateTo("");
            setTxSort("desc");
            setTxPage(1);
          },
        }}
      />

      <SourceEmailDrawer transactionId={inspectTxId} onClose={() => setInspectTxId(null)} />
    </div>
  );
}
