"use client";

import { ExceptionsTable } from "@/components/shared/exceptions-table";
import { StatusBadge } from "@/components/shared/status-badge";
import { useToast } from "@/components/shared/toast-provider";
import {
  useAccounts,
  useDismissException,
  useExceptions,
  useReprocessException,
} from "@/hooks/useTreasury";
import type { ExceptionItem } from "@/types";
import { ChevronDown, MailSearch } from "lucide-react";
import { useState } from "react";

export default function QuarantinePage() {
  const { showToast, showError } = useToast();
  const [category, setCategory] = useState<string>("");
  const [status, setStatus] = useState<string>("OPEN");
  const [selected, setSelected] = useState<ExceptionItem | null>(null);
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
  const reprocessMutation = useReprocessException();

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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-on-surface">Data-quality quarantine queue</h1>
        <p className="text-sm text-on-surface-variant mt-1">
          Duplicates, failed attempts, incomplete amounts, unmapped accounts, and maintenance
          notices isolated from posted balances.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <ExceptionsTable
            items={items ?? []}
            selectedId={selected?.id}
            isLoading={isLoading}
            categoryFilter={category}
            statusFilter={status}
            onCategoryChange={setCategory}
            onStatusChange={setStatus}
            onSelect={setSelected}
            onRefresh={async () => {
              await refetch();
            }}
          />
        </div>

        <div className="lg:col-span-5 bg-surface-container-lowest border border-outline-variant rounded-lg overflow-hidden h-fit shadow-card">
          <div className="border-b border-outline-variant px-5 py-3.5 flex items-center justify-between gap-3 bg-surface-container-low/60">
            <span className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
              Source Email &amp; Triage
            </span>
            {selected ? <StatusBadge status={selected.category} /> : null}
          </div>

          {selected ? (
            <div className="p-5 space-y-5">
              <div className="space-y-1">
                <h2 className="text-base font-semibold text-on-surface leading-snug">
                  {selected.email.subject}
                </h2>
                <p className="text-xs text-on-surface-variant leading-relaxed">{selected.reason}</p>
              </div>

              <div className="bg-surface-container-low border border-outline-variant rounded-md p-3.5 text-xs space-y-1.5">
                <p className="flex items-baseline justify-between gap-3">
                  <span className="text-on-surface-variant shrink-0">From</span>
                  <span className="font-mono text-on-surface truncate">
                    {selected.email.fromAddress}
                  </span>
                </p>
                <p className="flex items-baseline justify-between gap-3">
                  <span className="text-on-surface-variant shrink-0">Sent (WAT)</span>
                  <span className="font-mono text-on-surface">{selected.email.sentAtWat}</span>
                </p>
              </div>

              <pre className="bg-surface-container-low border border-outline-variant rounded-md p-3.5 text-xs font-mono text-on-surface whitespace-pre-wrap max-h-64 overflow-y-auto leading-relaxed">
                {selected.email.rawTextBody}
              </pre>

              {selected.status === "OPEN" ? (
                <div className="space-y-3 pt-3 border-t border-outline-variant">
                  {selected.category === "UNMAPPED_ACCOUNT" ? (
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
                          className="w-full h-10 appearance-none pl-3 pr-9 rounded-md bg-surface-container-low border border-outline-variant text-sm text-on-surface cursor-pointer focus:outline-none"
                        >
                          <option value="">Select target account...</option>
                          {(accounts ?? []).map((acc) => (
                            <option key={acc.id} value={acc.id}>
                              {acc.entityName} ({acc.bankName} {acc.accountMask})
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-on-surface-variant pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                      </div>
                      <button
                        type="button"
                        disabled={reprocessMutation.isPending}
                        onClick={() => handleReprocess(selected.id)}
                        className="w-full h-10 rounded-md bg-primary hover:bg-primary-container text-on-primary text-sm font-semibold cursor-pointer disabled:opacity-50"
                      >
                        {reprocessMutation.isPending ? "Reprocessing..." : "Map & post to ledger"}
                      </button>
                    </div>
                  ) : null}

                  <button
                    type="button"
                    disabled={dismissMutation.isPending}
                    onClick={() => handleDismiss(selected.id)}
                    className="w-full h-10 rounded-md border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-sm font-semibold text-on-surface cursor-pointer disabled:opacity-50"
                  >
                    {dismissMutation.isPending ? "Dismissing..." : "Confirm & dismiss"}
                  </button>
                </div>
              ) : null}
            </div>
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
    </div>
  );
}
