import { API_ENDPOINTS } from "@/constants";
import type {
  AccountItem,
  CreateAccountPayload,
  ExceptionItem,
  IngestionBatch,
  LedgerTransaction,
  PortfolioSummary,
  RiskAlertItem,
  SourceEmailDetail,
  UpdateAccountPayload,
} from "@/types";
import { apiRequest } from "./client";

export async function fetchPortfolioSummary(): Promise<PortfolioSummary> {
  return apiRequest<PortfolioSummary>(API_ENDPOINTS.PORTFOLIO_SUMMARY);
}

export async function fetchAccounts(): Promise<AccountItem[]> {
  return apiRequest<AccountItem[]>(API_ENDPOINTS.ACCOUNTS);
}

export async function createAccount(payload: CreateAccountPayload): Promise<AccountItem> {
  return apiRequest<AccountItem>(API_ENDPOINTS.ACCOUNTS, {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function updateAccount(
  id: string,
  payload: UpdateAccountPayload,
): Promise<AccountItem> {
  return apiRequest<AccountItem>(`${API_ENDPOINTS.ACCOUNTS}/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
}

export async function fetchIngestionBatches(): Promise<IngestionBatch[]> {
  return apiRequest<IngestionBatch[]>(API_ENDPOINTS.INGESTION_BATCHES);
}

export async function uploadEmailExport(file: File): Promise<IngestionBatch> {
  const formData = new FormData();
  formData.append("file", file);
  return apiRequest<IngestionBatch>(API_ENDPOINTS.INGESTION_UPLOAD, {
    method: "POST",
    body: formData,
  });
}

export async function fetchAccountLedger(
  accountId: string,
  params?: { direction?: "CREDIT" | "DEBIT"; search?: string },
): Promise<LedgerTransaction[]> {
  const searchParams = new URLSearchParams();
  if (params?.direction) searchParams.set("direction", params.direction);
  if (params?.search) searchParams.set("search", params.search);
  const qs = searchParams.toString();
  return apiRequest<LedgerTransaction[]>(
    `${API_ENDPOINTS.ACCOUNT_LEDGER}/${accountId}${qs ? `?${qs}` : ""}`,
  );
}

export async function fetchSourceEmail(transactionId: string): Promise<SourceEmailDetail> {
  return apiRequest<SourceEmailDetail>(
    `${API_ENDPOINTS.TRANSACTION_SOURCE}/${transactionId}/source-email`,
  );
}

export async function fetchExceptions(params?: {
  category?: string;
  status?: string;
}): Promise<ExceptionItem[]> {
  const searchParams = new URLSearchParams();
  if (params?.category) searchParams.set("category", params.category);
  if (params?.status) searchParams.set("status", params.status);
  const qs = searchParams.toString();
  return apiRequest<ExceptionItem[]>(`${API_ENDPOINTS.EXCEPTIONS}${qs ? `?${qs}` : ""}`);
}

export async function dismissException(id: string, note?: string): Promise<ExceptionItem> {
  return apiRequest<ExceptionItem>(`${API_ENDPOINTS.EXCEPTIONS}/${id}/dismiss`, {
    method: "POST",
    body: JSON.stringify({ note }),
  });
}

export async function reprocessException(
  id: string,
  accountId: string,
  note?: string,
): Promise<ExceptionItem> {
  return apiRequest<ExceptionItem>(`${API_ENDPOINTS.EXCEPTIONS}/${id}/reprocess`, {
    method: "POST",
    body: JSON.stringify({ accountId, note }),
  });
}

export async function fetchAlerts(params?: {
  status?: string;
  ruleType?: string;
}): Promise<RiskAlertItem[]> {
  const searchParams = new URLSearchParams();
  if (params?.status) searchParams.set("status", params.status);
  if (params?.ruleType) searchParams.set("ruleType", params.ruleType);
  const qs = searchParams.toString();
  return apiRequest<RiskAlertItem[]>(`${API_ENDPOINTS.ALERTS}${qs ? `?${qs}` : ""}`);
}

export async function acknowledgeAlert(id: string, note?: string): Promise<RiskAlertItem> {
  return apiRequest<RiskAlertItem>(`${API_ENDPOINTS.ALERTS}/${id}/acknowledge`, {
    method: "POST",
    body: JSON.stringify({ note }),
  });
}

export async function resolveAlert(id: string, note?: string): Promise<RiskAlertItem> {
  return apiRequest<RiskAlertItem>(`${API_ENDPOINTS.ALERTS}/${id}/resolve`, {
    method: "POST",
    body: JSON.stringify({ note }),
  });
}
