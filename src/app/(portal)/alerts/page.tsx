"use client";

import { AlertsTable } from "@/components/shared/alerts-table";
import { SourceEmailDrawer } from "@/components/shared/source-email-drawer";
import { useToast } from "@/components/shared/toast-provider";
import { useAcknowledgeAlert, useAlerts, useResolveAlert } from "@/hooks/useTreasury";
import { useState } from "react";

export default function RiskAlertsPage() {
  const { showToast, showError } = useToast();
  const [status, setStatus] = useState<string>("OPEN");
  const [ruleType, setRuleType] = useState<string>("");
  const [inspectTxId, setInspectTxId] = useState<string | null>(null);
  const [pendingAction, setPendingAction] = useState<{
    id: string;
    action: "acknowledge" | "resolve";
  } | null>(null);
  const [observationNote, setObservationNote] = useState("");

  const {
    data: alerts,
    isLoading,
    refetch,
  } = useAlerts({
    ...(status ? { status } : {}),
    ...(ruleType ? { ruleType } : {}),
  });
  const acknowledgeMutation = useAcknowledgeAlert();
  const resolveMutation = useResolveAlert();

  const handleConfirmAction = async () => {
    if (!pendingAction) return;
    const note = observationNote.trim() || undefined;
    try {
      if (pendingAction.action === "acknowledge") {
        await acknowledgeMutation.mutateAsync({ id: pendingAction.id, note });
        showToast("success", "Alert acknowledged");
      } else {
        await resolveMutation.mutateAsync({ id: pendingAction.id, note });
        showToast("success", "Alert resolved");
      }
      setPendingAction(null);
      setObservationNote("");
    } catch (err: unknown) {
      showError(
        err,
        pendingAction.action === "acknowledge"
          ? "Unable to acknowledge alert."
          : "Unable to resolve alert.",
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-on-surface">
          Risk Alert Monitoring
        </h1>
      </div>

      <AlertsTable
        alerts={alerts ?? []}
        isLoading={isLoading}
        statusFilter={status}
        ruleFilter={ruleType}
        onStatusChange={setStatus}
        onRuleChange={setRuleType}
        onInspectSource={setInspectTxId}
        onAcknowledge={(id) => {
          setObservationNote("");
          setPendingAction({ id, action: "acknowledge" });
        }}
        onResolve={(id) => {
          setObservationNote("");
          setPendingAction({ id, action: "resolve" });
        }}
        isMutating={acknowledgeMutation.isPending || resolveMutation.isPending}
        onRefresh={async () => {
          await refetch();
        }}
      />

      <SourceEmailDrawer transactionId={inspectTxId} onClose={() => setInspectTxId(null)} />

      {pendingAction ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-on-surface/40 p-4">
          <div className="w-full max-w-md rounded-lg border border-outline-variant bg-surface-container-lowest shadow-card overflow-hidden">
            <div className="p-5 space-y-3">
              <h2 className="text-base font-semibold text-on-surface">
                {pendingAction.action === "acknowledge"
                  ? "Acknowledge risk alert"
                  : "Resolve risk alert"}
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Record an optional monitoring observation or action taken for audit traceability.
              </p>
              <div className="space-y-1.5">
                <label
                  htmlFor="alert-observation-note"
                  className="block text-xs font-semibold text-on-surface"
                >
                  Observation note (optional)
                </label>
                <textarea
                  id="alert-observation-note"
                  rows={3}
                  maxLength={500}
                  value={observationNote}
                  onChange={(e) => setObservationNote(e.target.value)}
                  placeholder="e.g., Confirmed supplier settlement with treasury head; liquidity topped up."
                  className="w-full rounded-md border border-outline-variant bg-surface-container-low p-3 text-xs text-on-surface placeholder:text-on-surface-variant focus:outline-none focus:border-primary"
                />
              </div>
            </div>
            <div className="px-5 py-3.5 border-t border-outline-variant bg-surface-container-low/60 flex items-center justify-end gap-2">
              <button
                type="button"
                disabled={acknowledgeMutation.isPending || resolveMutation.isPending}
                onClick={() => {
                  setPendingAction(null);
                  setObservationNote("");
                }}
                className="h-9 px-3.5 rounded-md border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-high text-xs font-semibold text-on-surface cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={acknowledgeMutation.isPending || resolveMutation.isPending}
                onClick={handleConfirmAction}
                className="h-9 px-4 rounded-md bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {acknowledgeMutation.isPending || resolveMutation.isPending
                  ? "Saving..."
                  : pendingAction.action === "acknowledge"
                    ? "Confirm acknowledge"
                    : "Confirm resolve"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
