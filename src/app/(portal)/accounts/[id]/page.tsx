"use client";

import { LedgerTable } from "@/components/shared/ledger-table";
import { SourceEmailDrawer } from "@/components/shared/source-email-drawer";
import { ROUTES } from "@/constants";
import { useAccountLedger, useAccounts } from "@/hooks/useTreasury";
import { formatCurrency } from "@/utils/currency";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";

export default function AccountLedgerPage() {
  const params = useParams<{ id: string }>();
  const accountId = params.id;
  const [selectedTxId, setSelectedTxId] = useState<string | null>(null);

  const { data: accounts } = useAccounts();
  const account = accounts?.find((a) => a.id === accountId);
  const { data: transactions, isLoading, refetch } = useAccountLedger(accountId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <Link
            href={ROUTES.ACCOUNTS}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-container transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to accounts</span>
          </Link>
          <h1 className="text-2xl font-semibold text-on-surface">
            {account ? (
              <>
                {account.entityName}{" "}
                <span className="font-mono font-bold text-lime-600">{account.accountMask}</span>
              </>
            ) : (
              "Account ledger"
            )}
          </h1>
        </div>

        {account ? (
          <div className="bg-surface-container-lowest border border-outline-variant rounded-[12px] px-4 py-3 text-right">
            <p className="text-xs text-on-surface-variant">Estimated closing balance</p>
            <p
              className={`text-lg font-bold tabular-nums ${
                account.estimatedBalance < 0 ? "text-error" : "text-lime-600"
              }`}
            >
              {formatCurrency(account.estimatedBalance)}
            </p>
          </div>
        ) : null}
      </div>

      <LedgerTable
        transactions={transactions ?? []}
        isLoading={isLoading}
        onInspectSource={(id) => setSelectedTxId(id)}
        onRefresh={async () => {
          await refetch();
        }}
      />

      <SourceEmailDrawer transactionId={selectedTxId} onClose={() => setSelectedTxId(null)} />
    </div>
  );
}
