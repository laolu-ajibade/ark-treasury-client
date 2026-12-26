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

  const handleAcknowledge = async (id: string) => {
    try {
      await acknowledgeMutation.mutateAsync({ id });
      showToast("success", "Alert acknowledged");
    } catch (err: unknown) {
      showError(err, "Unable to acknowledge alert.");
    }
  };

  const handleResolve = async (id: string) => {
    try {
      await resolveMutation.mutateAsync({ id });
      showToast("success", "Alert resolved");
    } catch (err: unknown) {
      showError(err, "Unable to resolve alert.");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold text-on-surface">Risk alert monitoring</h1>
        <p className="text-sm text-on-surface-variant mt-1">
          Deterministic alerts for balances below liquidity floor and outgoing transfers above
          threshold.
        </p>
      </div>

      <AlertsTable
        alerts={alerts ?? []}
        isLoading={isLoading}
        statusFilter={status}
        ruleFilter={ruleType}
        onStatusChange={setStatus}
        onRuleChange={setRuleType}
        onInspectSource={setInspectTxId}
        onAcknowledge={handleAcknowledge}
        onResolve={handleResolve}
        isMutating={acknowledgeMutation.isPending || resolveMutation.isPending}
        onRefresh={async () => {
          await refetch();
        }}
      />

      <SourceEmailDrawer transactionId={inspectTxId} onClose={() => setInspectTxId(null)} />
    </div>
  );
}
