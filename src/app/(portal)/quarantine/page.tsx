"use client";

import { ExceptionsTable } from "@/components/shared/exceptions-table";
import { HighlightedMaskText } from "@/components/shared/highlighted-mask-text";
import { StatusBadge } from "@/components/shared/status-badge";
import { useToast } from "@/components/shared/toast-provider";
import { ROUTES } from "@/constants";
import {
  useAccounts,
  useBulkDismissExceptions,
  useDismissException,
  useExceptions,
  useReprocessException,
} from "@/hooks/useTreasury";
import type { ExceptionItem } from "@/types";
import { AlertTriangle, ChevronDown, MailSearch } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

export default function QuarantinePage() {
  const { showToast, showError } = useToast();
  const [category, setCategory] = useState<string>("");
  const [status, setStatus] = useState<string>("OPEN");
  const [selected, setSelected] = useState<ExceptionItem | null>(null);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set());
  const [showBulkConfirm, setShowBulkConfirm] = useState(false);
  const [targetAccountId, setTargetAccountId] = useState<string>("");

  const {
    data: items,
    isLoading,
    refetch,
  } = useExceptions({
    ...(category ? { category } : {}),
    ...(status ? { status } : {}),
  });
  const { data: accounts } = useAccounts();
  const dismissMutation = useDismissException();
  const bulkDismissMutation = useBulkDismissExceptions();
  const reprocessMutation = useReprocessException();

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleSelectAll = (ids: string[], checked: boolean) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      for (const id of ids) {
        if (checked) {
          next.add(id);
        } else {
          next.delete(id);
        }
      }
      return next;
    });
  };

  const handleBulkDismiss = async () => {
    if (selectedIds.size === 0) return;
    try {
      const res = await bulkDismissMutation.mutateAsync({ ids: [...selectedIds] });
      showToast("success", `${res.dismissedCount} exceptions dismissed from active queue`);
      if (selected && selectedIds.has(selected.id)) setSelected(null);
      setSelectedIds(new Set());
      setShowBulkConfirm(false);
    } catch (err: unknown) {
      showError(err, "Unable to dismiss selected exceptions.");
    }
  };

  const handleDismiss = async (id: string) => {
    try {
      await dismissMutation.mutateAsync({ id });
      showToast("success", "Exception dismissed from active queue");
      if (selected?.id === id) setSelected(null);
    } catch (err: unknown) {
      showError(err, "Unable to dismiss exception.");
    }
  };

  const handleReprocess = async (id: string) => {
    if (!targetAccountId) {
      showError("Select a target registered account first.");
      return;
    }
    try {
      await reprocessMutation.mutateAsync({ id, accountId: targetAccountId });
      showToast("success", "Unmapped email posted to ledger");
      setSelected(null);
    } catch (err: unknown) {
      showError(err, "Unable to reprocess quarantined item.");
    }
  };

  const itemList = items ?? [];
  const activeSelected =
    selected && itemList.some((item) => item.id === selected.id) ? selected : (itemList[0] ?? null);
  const hasUnmappedSelected = itemList.some(
    (item) => selectedIds.has(item.id) && item.category === "UNMAPPED_ACCOUNT",
  );

  return (
    <div className="space-y-6">
      <div className="flex items-baseline justify-between gap-4">
        <h1 className="text-2xl font-semibold tracking-tight text-on-surface">
          Data Quarantine Queue
        </h1>
        {!isLoading ? (
          <span className="text-xs font-mono tabular-nums text-on-surface-variant">
            {itemList.length} {itemList.length === 1 ? "item" : "items"}
          </span>
        ) : null}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7">
          <ExceptionsTable
            items={itemList}
            selectedId={activeSelected?.id}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelect}
            onToggleSelectAll={toggleSelectAll}
            onBulkDismiss={() => setShowBulkConfirm(true)}
            onClearSelection={() => setSelectedIds(new Set())}
            isBulkDismissing={bulkDismissMutation.isPending}
            isLoading={isLoading}
            categoryFilter={category}
            statusFilter={status}
            onCategoryChange={(val) => {
              setCategory(val);
              setSelectedIds(new Set());
            }}
            onStatusChange={(val) => {
              setStatus(val);
              setSelectedIds(new Set());
            }}
            onSelect={setSelected}
            onRefresh={async () => {
              await refetch();
            }}
          />
        </div>

        <div className="lg:col-span-5 lg:sticky lg:top-6 bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden shadow-card">
          <div className="border-b border-outline-variant px-5 py-3.5 flex items-center justify-between gap-3 bg-surface-container-low/60">
            <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
              Source Email &amp; Triage
            </span>
            {activeSelected ? <StatusBadge status={activeSelected.category} /> : null}
          </div>

          {activeSelected ? (
            <>
              <div className="p-5 space-y-4">
                <div className="space-y-2">
                  <h2 className="text-base font-semibold text-on-surface leading-snug">
                    <HighlightedMaskText text={activeSelected.email.subject} />
                  </h2>
                  <div className="rounded-md bg-rose-50 border border-rose-200 border-l-4 border-l-rose-500 px-3.5 py-2.5 text-xs font-medium text-rose-900 leading-relaxed">
                    {activeSelected.reason}
                  </div>
                </div>

                <div className="rounded-md border border-outline-variant divide-y divide-outline-variant text-xs">
                  <div className="px-3.5 py-2 flex items-baseline justify-between gap-3">
                    <span className="text-on-surface-variant shrink-0">From</span>
                    <span className="font-mono text-on-surface truncate">
                      {activeSelected.email.fromAddress}
                    </span>
                  </div>
                  <div className="px-3.5 py-2 flex items-baseline justify-between gap-3">
                    <span className="text-on-surface-variant shrink-0">Sent (WAT)</span>
                    <span className="font-mono text-on-surface tabular-nums">
                      {activeSelected.email.sentAtWat}
                    </span>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-on-surface-variant">
                    Raw message body
                  </p>
                  <pre className="bg-surface-container-low border border-outline-variant rounded-md p-3.5 text-xs font-mono text-on-surface whitespace-pre-wrap max-h-64 overflow-y-auto leading-relaxed">
                    {activeSelected.email.rawTextBody}
                  </pre>
                </div>
              </div>

              {activeSelected.status === "OPEN" ? (
                <div className="px-5 py-4 border-t border-outline-variant bg-surface-container-low/50 space-y-3">
                  {activeSelected.category === "UNMAPPED_ACCOUNT" ? (
                    <div className="space-y-2">
                      <label
                        htmlFor="map-account-select"
                        className="block text-xs font-semibold text-on-surface"
                      >
                        Map to registered account &amp; reprocess
                      </label>
                      <div className="relative">
                        <select
                          id="map-account-select"
                          value={targetAccountId}
                          onChange={(e) => setTargetAccountId(e.target.value)}
                          className="w-full h-10 appearance-none pl-3 pr-9 rounded-md bg-surface-container-lowest border border-outline-variant text-sm text-on-surface cursor-pointer focus:outline-none"
                        >
                          <option value="">Select target account...</option>
                          {(accounts ?? []).map((acc) => (
                            <option key={acc.id} value={acc.id}>
                              {acc.entityName} · {acc.bankName} {acc.accountMask}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-on-surface-variant pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                      </div>
                      <button
                        type="button"
                        disabled={reprocessMutation.isPending}
                        onClick={() => handleReprocess(activeSelected.id)}
                        className="w-full h-10 rounded-md bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50"
                      >
                        {reprocessMutation.isPending ? "Reprocessing..." : "Map & post to ledger"}
                      </button>
                    </div>
                  ) : null}

                  {activeSelected.category === "INCOMPLETE_OR_UNREADABLE" ||
                  activeSelected.category === "NON_TRANSACTION_NOTICE" ? (
                    <p className="text-xs text-on-surface-variant leading-relaxed">
                      Missing transaction fields cannot be edited here. If this represents a valid
                      transaction, dismiss it and re-upload a complete export or screenshot in{" "}
                      <Link
                        href={ROUTES.INGESTION}
                        className="font-semibold text-primary hover:text-primary-container transition-colors"
                      >
                        Email Ingestion
                      </Link>
                      .
                    </p>
                  ) : null}

                  <button
                    type="button"
                    disabled={dismissMutation.isPending}
                    onClick={() => handleDismiss(activeSelected.id)}
                    className={`w-full h-10 rounded-md text-xs font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                      activeSelected.category === "UNMAPPED_ACCOUNT"
                        ? "border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700"
                        : "bg-primary hover:bg-primary-container text-on-primary"
                    }`}
                  >
                    {dismissMutation.isPending ? "Dismissing..." : "Confirm & dismiss"}
                  </button>
                </div>
              ) : (
                <div className="px-5 py-3 border-t border-outline-variant bg-surface-container-low/50 flex items-center justify-between text-xs text-on-surface-variant">
                  <span>Triage status</span>
                  <StatusBadge status={activeSelected.status} />
                </div>
              )}
            </>
          ) : (
            <div className="py-14 px-6 flex flex-col items-center justify-center text-center">
              <div className="w-10 h-10 rounded-lg bg-surface-container-low border border-outline-variant flex items-center justify-center text-on-surface-variant mb-3">
                <MailSearch className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-on-surface">No quarantined item selected</p>
              <p className="text-xs text-on-surface-variant mt-1 max-w-xs leading-relaxed">
                Select an exception from the queue to inspect the raw source email, review the
                quarantine reason, or map it to a registered account.
              </p>
            </div>
          )}
        </div>
      </div>

      {showBulkConfirm ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 p-4">
          <div className="w-full max-w-md rounded-lg border border-outline-variant bg-surface-container-lowest shadow-card overflow-hidden">
            <div className="p-5 space-y-3">
              <h2 className="text-base font-semibold text-on-surface">
                Dismiss {selectedIds.size} quarantined {selectedIds.size === 1 ? "item" : "items"}?
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                These emails will be marked as dismissed and removed from your active queue without
                posting to any ledger.
              </p>
              {hasUnmappedSelected ? (
                <div className="rounded-md bg-rose-50 border border-rose-200 p-3 flex items-start gap-2.5 text-xs text-rose-900">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span>
                    Your selection includes <strong>Unmapped Account</strong> alerts that may
                    represent valid transactions. Map them to a registered account first if you want
                    them posted.
                  </span>
                </div>
              ) : null}
            </div>
            <div className="px-5 py-3.5 border-t border-outline-variant bg-surface-container-low/60 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={bulkDismissMutation.isPending}
                onClick={() => setShowBulkConfirm(false)}
                className="h-9 px-3.5 rounded-md border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-high text-xs font-semibold text-on-surface cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={bulkDismissMutation.isPending}
                onClick={handleBulkDismiss}
                className="h-9 px-4 rounded-md bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {bulkDismissMutation.isPending
                  ? "Dismissing..."
                  : `Confirm & dismiss (${selectedIds.size})`}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
