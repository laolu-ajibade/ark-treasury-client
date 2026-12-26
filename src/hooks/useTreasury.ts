"use client";

import { CACHE_STALE_MS, QUERY_KEYS } from "@/constants";
import {
  askIntelligenceQuestion,
  fetchIntelligenceSummary,
} from "@/services/api/intelligence.service";
import {
  acknowledgeAlert,
  bulkDismissExceptions,
  createAccount,
  deleteAccount,
  dismissException,
  fetchAccountLedger,
  fetchAccounts,
  fetchAlerts,
  fetchAllTransactions,
  fetchAuditLogs,
  fetchExceptions,
  fetchIngestionBatches,
  fetchPortfolioSummary,
  fetchSourceEmail,
  reprocessException,
  resolveAlert,
  updateAccount,
  uploadEmailExport,
} from "@/services/api/treasury.service";
import type { CreateAccountPayload, UpdateAccountPayload } from "@/types";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function usePortfolioSummary() {
  return useQuery({
    queryKey: QUERY_KEYS.PORTFOLIO,
    queryFn: fetchPortfolioSummary,
  });
}

export function useAccounts() {
  return useQuery({
    queryKey: QUERY_KEYS.ACCOUNTS,
    queryFn: fetchAccounts,
    staleTime: CACHE_STALE_MS.REFERENCE_LOOKUP,
  });
}

export function useCreateAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAccountPayload) => createAccount(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.ACCOUNTS });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.PORTFOLIO });
      qc.invalidateQueries({ queryKey: ["audit"] });
    },
  });
}

export function useUpdateAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateAccountPayload }) =>
      updateAccount(id, payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.ACCOUNTS });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.PORTFOLIO });
      qc.invalidateQueries({ queryKey: ["alerts"] });
      qc.invalidateQueries({ queryKey: ["ledger"] });
      qc.invalidateQueries({ queryKey: ["audit"] });
    },
  });
}

export function useDeleteAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, deleteRecords }: { id: string; deleteRecords: boolean }) =>
      deleteAccount(id, deleteRecords),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.ACCOUNTS });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.PORTFOLIO });
      qc.invalidateQueries({ queryKey: ["alerts"] });
      qc.invalidateQueries({ queryKey: ["ledger"] });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.INTELLIGENCE_SUMMARY });
      qc.invalidateQueries({ queryKey: ["audit"] });
    },
  });
}

export function useIngestionBatches() {
  return useQuery({
    queryKey: QUERY_KEYS.BATCHES,
    queryFn: fetchIngestionBatches,
    staleTime: CACHE_STALE_MS.REALTIME_FEED,
  });
}

export function useUploadEmailExport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (file: File) => uploadEmailExport(file),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.BATCHES });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.PORTFOLIO });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.ACCOUNTS });
      qc.invalidateQueries({ queryKey: ["exceptions"] });
      qc.invalidateQueries({ queryKey: ["alerts"] });
      qc.invalidateQueries({ queryKey: ["ledger"] });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.INTELLIGENCE_SUMMARY });
      qc.invalidateQueries({ queryKey: ["audit"] });
    },
  });
}

export function useAccountLedger(
  accountId: string,
  params?: { direction?: "CREDIT" | "DEBIT"; search?: string },
) {
  return useQuery({
    queryKey: [...QUERY_KEYS.LEDGER(accountId), params?.direction ?? "ALL", params?.search ?? ""],
    queryFn: () => fetchAccountLedger(accountId, params),
    enabled: Boolean(accountId),
    placeholderData: keepPreviousData,
  });
}

export function useAllTransactions(params?: {
  page?: number;
  pageSize?: number;
  direction?: string;
  accountStatus?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  sort?: "asc" | "desc";
}) {
  return useQuery({
    queryKey: [
      ...QUERY_KEYS.ALL_TRANSACTIONS(
        params?.page,
        params?.search,
        params?.direction,
        params?.accountStatus,
        params?.sort,
      ),
      params?.dateFrom ?? "",
      params?.dateTo ?? "",
    ],
    queryFn: () => fetchAllTransactions(params),
    placeholderData: keepPreviousData,
  });
}

export function useAuditLogs(params?: {
  page?: number;
  pageSize?: number;
  action?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  sort?: "asc" | "desc";
}) {
  return useQuery({
    queryKey: [
      ...QUERY_KEYS.AUDIT(params?.page, params?.action, params?.search, params?.sort),
      params?.dateFrom ?? "",
      params?.dateTo ?? "",
    ],
    queryFn: () => fetchAuditLogs(params),
    staleTime: CACHE_STALE_MS.REALTIME_FEED,
    placeholderData: keepPreviousData,
  });
}

export function useSourceEmail(transactionId: string | null) {
  return useQuery({
    queryKey: QUERY_KEYS.SOURCE_EMAIL(transactionId ?? ""),
    queryFn: () => fetchSourceEmail(transactionId ?? ""),
    enabled: Boolean(transactionId),
  });
}

export function useExceptions(params?: { category?: string; status?: string }) {
  return useQuery({
    queryKey: QUERY_KEYS.EXCEPTIONS(params?.category, params?.status),
    queryFn: () => fetchExceptions(params),
    placeholderData: keepPreviousData,
  });
}

export function useDismissException() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, note }: { id: string; note?: string }) => dismissException(id, note),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["exceptions"] });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.PORTFOLIO });
      qc.invalidateQueries({ queryKey: ["audit"] });
    },
  });
}

export function useBulkDismissExceptions() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ ids, note }: { ids: string[]; note?: string }) =>
      bulkDismissExceptions(ids, note),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["exceptions"] });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.PORTFOLIO });
      qc.invalidateQueries({ queryKey: ["audit"] });
    },
  });
}

export function useReprocessException() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, accountId, note }: { id: string; accountId: string; note?: string }) =>
      reprocessException(id, accountId, note),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["exceptions"] });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.PORTFOLIO });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.ACCOUNTS });
      qc.invalidateQueries({ queryKey: ["alerts"] });
      qc.invalidateQueries({ queryKey: ["ledger"] });
      qc.invalidateQueries({ queryKey: ["audit"] });
    },
  });
}

export function useAlerts(params?: { status?: string; ruleType?: string }) {
  return useQuery({
    queryKey: QUERY_KEYS.ALERTS(params?.status, params?.ruleType),
    queryFn: () => fetchAlerts(params),
    placeholderData: keepPreviousData,
  });
}

export function useAcknowledgeAlert() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, note }: { id: string; note?: string }) => acknowledgeAlert(id, note),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["alerts"] });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.PORTFOLIO });
      qc.invalidateQueries({ queryKey: ["audit"] });
    },
  });
}

export function useResolveAlert() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, note }: { id: string; note?: string }) => resolveAlert(id, note),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["alerts"] });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.PORTFOLIO });
      qc.invalidateQueries({ queryKey: ["audit"] });
    },
  });
}

export function useIntelligenceSummary() {
  return useQuery({
    queryKey: QUERY_KEYS.INTELLIGENCE_SUMMARY,
    queryFn: fetchIntelligenceSummary,
  });
}

export function useAskIntelligence() {
  return useMutation({
    mutationFn: (payload: { question: string; accountId?: string }) =>
      askIntelligenceQuestion(payload),
  });
}
