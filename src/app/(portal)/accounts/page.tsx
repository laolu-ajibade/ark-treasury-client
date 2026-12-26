"use client";

import { TablePagination } from "@/components/shared/table-pagination";
import { useToast } from "@/components/shared/toast-provider";
import { ROUTES, TABLE_CONFIG } from "@/constants";
import {
  useAccounts,
  useCreateAccount,
  useDeleteAccount,
  useUpdateAccount,
} from "@/hooks/useTreasury";
import { accountFormSchema } from "@/lib/schemas/auth.schema";
import type { AccountItem } from "@/types";
import { formatCurrency } from "@/utils/currency";
import { ArrowLeft, Plus, SlidersHorizontal, Trash2 } from "lucide-react";
import Link from "next/link";
import { type FormEvent, useState } from "react";

export default function AccountsPage() {
  const { showToast } = useToast();
  const { data: accounts, isLoading } = useAccounts();
  const createMutation = useCreateAccount();
  const updateMutation = useUpdateAccount();
  const deleteMutation = useDeleteAccount();

  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<AccountItem | null>(null);
  const [deleting, setDeleting] = useState<AccountItem | null>(null);
  const [deleteRecords, setDeleteRecords] = useState(true);
  const [inspectTxId, setInspectTxId] = useState<string | null>(null);
  const [page, setPage] = useState(1);

  const accountList = accounts ?? [];
  const totalPages = Math.max(1, Math.ceil(accountList.length / TABLE_CONFIG.DEFAULT_PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visibleAccounts = accountList.slice(
    (safePage - 1) * TABLE_CONFIG.DEFAULT_PAGE_SIZE,
    safePage * TABLE_CONFIG.DEFAULT_PAGE_SIZE,
  );

  const [entityName, setEntityName] = useState("");
  const [bankName, setBankName] = useState("");
  const [senderDomain, setSenderDomain] = useState("");
  const [accountMask, setAccountMask] = useState("");
  const [openingBalance, setOpeningBalance] = useState("0");
  const [liquidityFloor, setLiquidityFloor] = useState("0");
  const [largeOutgoingThreshold, setLargeOutgoingThreshold] = useState("0");

  const openEdit = (acc: AccountItem) => {
    setEditing(acc);
    setOpeningBalance(String(acc.openingBalance));
    setLiquidityFloor(String(acc.liquidityFloor));
    setLargeOutgoingThreshold(String(acc.largeOutgoingThreshold));
  };

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = accountFormSchema.safeParse({
      entityName,
      bankName,
      senderDomain,
      accountMask,
      openingBalance,
      liquidityFloor,
      largeOutgoingThreshold,
    });
    if (!parsed.success) {
      const msg = Object.values(parsed.error.flatten().fieldErrors).flat()[0];
      showToast("error", msg ?? "Invalid account details");
      return;
    }

    await createMutation.mutateAsync({
      entityName: parsed.data.entityName,
      bankName: parsed.data.bankName,
      senderDomains: [parsed.data.senderDomain],
      accountMask: parsed.data.accountMask,
      aliases: [parsed.data.accountMask, parsed.data.accountMask.replace(/\*/g, "")],
      openingBalance: parsed.data.openingBalance,
      liquidityFloor: parsed.data.liquidityFloor,
      largeOutgoingThreshold: parsed.data.largeOutgoingThreshold,
    });
    showToast("success", "Account registered");
    setShowAdd(false);
  };

  const handleUpdate = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    await updateMutation.mutateAsync({
      id: editing.id,
      payload: {
        openingBalance: Number(openingBalance),
        liquidityFloor: Number(liquidityFloor),
        largeOutgoingThreshold: Number(largeOutgoingThreshold),
      },
    });
    showToast("success", "Account thresholds updated and ledger re-evaluated");
    setEditing(null);
  };

  const handleDelete = async () => {
    if (!deleting) return;
    try {
      const res = await deleteMutation.mutateAsync({
        id: deleting.id,
        deleteRecords,
      });
      if (editing?.id === deleting.id) {
        setEditing(null);
      }
      showToast(
        "success",
        res.mode === "cascade"
          ? "Account and linked records permanently deleted"
          : `Account archived as ${res.label ?? "Deleted Account"}`,
      );
      setDeleting(null);
      setDeleteRecords(false);
    } catch (err: unknown) {
      showToast("error", err instanceof Error ? err.message : "Unable to delete account");
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1.5">
          <Link
            href={ROUTES.TRANSACTIONS}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:text-primary-container transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to ledgers</span>
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-on-surface">
            Account Registry
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShowAdd((prev) => !prev)}
          className="min-h-11 inline-flex items-center justify-center gap-2 bg-primary hover:bg-primary-container text-on-primary px-4 py-2.5 rounded-[12px] text-sm font-semibold cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Add account</span>
        </button>
      </div>

      {showAdd ? (
        <form
          onSubmit={handleCreate}
          className="bg-surface-container-lowest border border-outline-variant rounded-[16px] p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-on-surface">Register bank account</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="acc-entity"
                className="block text-xs font-semibold text-on-surface mb-1"
              >
                Entity name <span className="text-error">*</span>
              </label>
              <input
                id="acc-entity"
                required
                value={entityName}
                onChange={(e) => setEntityName(e.target.value)}
                placeholder="Alpha Commodities"
                className="w-full min-h-11 px-3 py-2 rounded-[10px] bg-surface-container-low border border-outline-variant text-sm focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="acc-bank"
                className="block text-xs font-semibold text-on-surface mb-1"
              >
                Bank name <span className="text-error">*</span>
              </label>
              <input
                id="acc-bank"
                required
                value={bankName}
                onChange={(e) => setBankName(e.target.value)}
                placeholder="Bank A"
                className="w-full min-h-11 px-3 py-2 rounded-[10px] bg-surface-container-low border border-outline-variant text-sm focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="acc-domain"
                className="block text-xs font-semibold text-on-surface mb-1"
              >
                Sender domain <span className="text-error">*</span>
              </label>
              <input
                id="acc-domain"
                required
                value={senderDomain}
                onChange={(e) => setSenderDomain(e.target.value)}
                placeholder="bank-a.example"
                className="w-full min-h-11 px-3 py-2 rounded-[10px] bg-surface-container-low border border-outline-variant text-sm focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="acc-mask"
                className="block text-xs font-semibold text-on-surface mb-1"
              >
                Account mask <span className="text-error">*</span>
              </label>
              <input
                id="acc-mask"
                required
                value={accountMask}
                onChange={(e) => setAccountMask(e.target.value)}
                placeholder="*1234"
                className="w-full min-h-11 px-3 py-2 rounded-[10px] bg-surface-container-low border border-outline-variant text-sm focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="acc-open"
                className="block text-xs font-semibold text-on-surface mb-1"
              >
                Opening NGN <span className="text-error">*</span>
              </label>
              <input
                id="acc-open"
                type="number"
                required
                value={openingBalance}
                onChange={(e) => setOpeningBalance(e.target.value)}
                className="w-full min-h-11 px-3 py-2 rounded-[10px] bg-surface-container-low border border-outline-variant text-sm focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="acc-floor"
                className="block text-xs font-semibold text-on-surface mb-1"
              >
                Liquidity floor NGN <span className="text-error">*</span>
              </label>
              <input
                id="acc-floor"
                type="number"
                required
                value={liquidityFloor}
                onChange={(e) => setLiquidityFloor(e.target.value)}
                className="w-full min-h-11 px-3 py-2 rounded-[10px] bg-surface-container-low border border-outline-variant text-sm focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="acc-large"
                className="block text-xs font-semibold text-on-surface mb-1"
              >
                Large outgoing NGN <span className="text-error">*</span>
              </label>
              <input
                id="acc-large"
                type="number"
                required
                value={largeOutgoingThreshold}
                onChange={(e) => setLargeOutgoingThreshold(e.target.value)}
                className="w-full min-h-11 px-3 py-2 rounded-[10px] bg-surface-container-low border border-outline-variant text-sm focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="min-h-11 px-4 py-2 rounded-[12px] border border-outline-variant text-sm font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="min-h-11 px-4 py-2 rounded-[12px] bg-primary text-on-primary text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              {createMutation.isPending ? "Saving..." : "Save account"}
            </button>
          </div>
        </form>
      ) : null}

      {editing ? (
        <form
          onSubmit={handleUpdate}
          className="bg-surface-container-lowest border border-primary/40 rounded-[16px] p-6 space-y-4"
        >
          <h2 className="text-base font-semibold text-on-surface">
            Update thresholds:{" "}
            <span className="text-primary">
              {editing.entityName}{" "}
              <span className="font-mono font-bold text-lime-600">{editing.accountMask}</span>
            </span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="edit-open"
                className="block text-xs font-semibold text-on-surface mb-1"
              >
                Opening balance (NGN)
              </label>
              <input
                id="edit-open"
                type="number"
                value={openingBalance}
                onChange={(e) => setOpeningBalance(e.target.value)}
                className="w-full min-h-11 px-3 py-2 rounded-[10px] bg-surface-container-low border border-outline-variant text-sm focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="edit-floor"
                className="block text-xs font-semibold text-on-surface mb-1"
              >
                Liquidity floor (NGN)
              </label>
              <input
                id="edit-floor"
                type="number"
                value={liquidityFloor}
                onChange={(e) => setLiquidityFloor(e.target.value)}
                className="w-full min-h-11 px-3 py-2 rounded-[10px] bg-surface-container-low border border-outline-variant text-sm focus:outline-none"
              />
            </div>
            <div>
              <label
                htmlFor="edit-large"
                className="block text-xs font-semibold text-on-surface mb-1"
              >
                Large outgoing threshold (NGN)
              </label>
              <input
                id="edit-large"
                type="number"
                value={largeOutgoingThreshold}
                onChange={(e) => setLargeOutgoingThreshold(e.target.value)}
                className="w-full min-h-11 px-3 py-2 rounded-[10px] bg-surface-container-low border border-outline-variant text-sm focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="min-h-11 px-4 py-2 rounded-[12px] border border-outline-variant text-sm font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={updateMutation.isPending}
              className="min-h-11 px-4 py-2 rounded-[12px] bg-primary text-on-primary text-sm font-semibold cursor-pointer disabled:opacity-50"
            >
              {updateMutation.isPending ? "Recalculating..." : "Save & recalculate"}
            </button>
          </div>
        </form>
      ) : null}

      <div className="bg-surface-container-lowest border border-outline-variant rounded-[16px] overflow-hidden">
        {isLoading ? (
          <div className="p-6 space-y-3">
            <div className="h-12 rounded-[10px] bg-surface-container-low" />
            <div className="h-12 rounded-[10px] bg-surface-container-low" />
          </div>
        ) : (
          <div className="overflow-x-auto no-scrollbar">
            <table className="w-full text-left text-xs">
              <thead className="bg-surface-container-low text-on-surface-variant border-b border-outline-variant">
                <tr>
                  <th className="px-4 py-3 font-semibold w-12">#</th>
                  <th className="px-4 py-3 font-semibold">Entity &amp; Bank</th>
                  <th className="px-4 py-3 font-semibold">Mask</th>
                  <th className="px-4 py-3 font-semibold text-right">Opening</th>
                  <th className="px-4 py-3 font-semibold text-right">Liquidity floor</th>
                  <th className="px-4 py-3 font-semibold text-right">Large outgoing</th>
                  <th className="px-4 py-3 font-semibold text-right">Estimated balance</th>
                  <th className="px-4 py-3 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {visibleAccounts.map((acc, index) => (
                  <tr key={acc.id} className="hover:bg-surface-container-low/60">
                    <td className="px-4 py-3.5 font-mono tabular-nums text-on-surface-variant whitespace-nowrap">
                      {(safePage - 1) * TABLE_CONFIG.DEFAULT_PAGE_SIZE + index + 1}
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-semibold text-on-surface">{acc.entityName}</p>
                      <p className="font-bold text-lime-600">{acc.bankName}</p>
                    </td>
                    <td className="px-4 py-3.5 font-mono font-bold text-lime-600">
                      {acc.accountMask}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums font-semibold">
                      {formatCurrency(acc.openingBalance)}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums">
                      {formatCurrency(acc.liquidityFloor)}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums">
                      {formatCurrency(acc.largeOutgoingThreshold)}
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums font-bold text-on-surface">
                      {formatCurrency(acc.estimatedBalance)}
                    </td>
                    <td className="px-4 py-3.5 text-right space-x-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => openEdit(acc)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-[8px] border border-outline-variant text-xs font-semibold hover:bg-surface-container-low cursor-pointer"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        <span>Thresholds</span>
                      </button>
                      <Link
                        href={`${ROUTES.ACCOUNTS}/${acc.id}`}
                        className="inline-flex items-center px-3 py-1.5 rounded-[8px] bg-primary text-on-primary text-xs font-semibold"
                      >
                        Ledger
                      </Link>
                      <button
                        type="button"
                        aria-label={`Delete ${acc.entityName}`}
                        title={`Delete ${acc.entityName}`}
                        onClick={() => {
                          setDeleteRecords(true);
                          setDeleting(acc);
                        }}
                        className="inline-flex items-center justify-center p-1.5 rounded-[8px] text-error hover:bg-error-container/40 transition-colors cursor-pointer align-middle"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <TablePagination
              page={safePage}
              totalPages={totalPages}
              totalItems={accountList.length}
              itemLabel="accounts"
              onPageChange={setPage}
            />
          </div>
        )}
      </div>

      {deleting ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-background/40">
          <dialog
            open
            aria-labelledby="delete-account-title"
            className="relative m-0 w-full max-w-md rounded-xl border border-outline-variant bg-surface-container-lowest p-6 shadow-elevated space-y-4 text-on-surface"
          >
            <div className="space-y-1.5">
              <h2 id="delete-account-title" className="text-base font-semibold text-on-surface">
                Delete{" "}
                <span className="text-error">
                  {deleting.entityName}{" "}
                  <span className="font-mono font-bold text-lime-600">{deleting.accountMask}</span>
                </span>
                ?
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                This removes the account from your active registry and stops matching future emails
                to it.
              </p>
            </div>

            <label className="flex items-start gap-2.5 p-3 rounded-lg border border-outline-variant bg-surface-container-low cursor-pointer">
              <input
                type="checkbox"
                checked={deleteRecords}
                onChange={(e) => setDeleteRecords(e.target.checked)}
                className="mt-0.5 rounded border-outline-variant"
              />
              <span className="text-xs leading-relaxed text-on-surface">
                <strong className="block">
                  Also permanently delete posted transactions and risk alerts
                </strong>
                <span className="text-on-surface-variant">
                  {deleteRecords
                    ? "All posted transactions, risk alerts, and source email links for this account will be permanently removed so re-uploading avoids duplicates."
                    : "Leave unchecked to keep existing transactions and risk alerts under a numbered Deleted Account label. Note: preserved inflows, outflows, and open alerts will still count toward Overview totals until those alerts are resolved."}
                </span>
              </span>
            </label>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={() => {
                  setDeleting(null);
                  setDeleteRecords(false);
                }}
                className="h-9 px-4 rounded-md border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-xs font-semibold text-on-surface cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleteMutation.isPending}
                onClick={handleDelete}
                className="h-9 px-4 rounded-md bg-error hover:bg-error/90 text-on-error text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {deleteMutation.isPending ? "Deleting..." : "Delete account"}
              </button>
            </div>
          </dialog>
        </div>
      ) : null}
    </div>
  );
}
