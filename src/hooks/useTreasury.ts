"use client";

import { QUERY_KEYS } from "@/constants";
import {
  askIntelligenceQuestion,
  fetchIntelligenceSummary,
} from "@/services/api/intelligence.service";
import {
  acknowledgeAlert,
  createAccount,
  dismissException,
  fetchAccountLedger,
  fetchAccounts,
  fetchAlerts,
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
  });
}

export function useCreateAccount() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: CreateAccountPayload) => createAccount(payload),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: QUERY_KEYS.ACCOUNTS });
      qc.invalidateQueries({ queryKey: QUERY_KEYS.PORTFOLIO });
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
    },
  });
}

export function useIngestionBatches() {
  return useQuery({
    queryKey: QUERY_KEYS.BATCHES,
    queryFn: fetchIngestionBatches,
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
