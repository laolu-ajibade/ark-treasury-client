import { API_ENDPOINTS } from "@/constants";
import type {
  AccountItem,
  AuditLogItem,
  CreateAccountPayload,
  ExceptionItem,
  IngestionBatch,
  LedgerTransaction,
  PaginatedResponse,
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

export async function deleteAccount(
  id: string,
  deleteRecords: boolean,
): Promise<{ deleted: true; mode: "cascade" | "archived"; label?: string }> {
  return apiRequest<{ deleted: true; mode: "cascade" | "archived"; label?: string }>(
    `${API_ENDPOINTS.ACCOUNTS}/${id}?deleteRecords=${String(deleteRecords)}`,
    {
      method: "DELETE",
    },
  );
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

export async function fetchAllTransactions(params?: {
  page?: number;
  pageSize?: number;
  direction?: string;
  accountStatus?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  sort?: "asc" | "desc";
}): Promise<PaginatedResponse<LedgerTransaction>> {
  const sp = new URLSearchParams();
  if (params?.page) sp.set("page", String(params.page));
  if (params?.pageSize) sp.set("pageSize", String(params.pageSize));
  if (params?.direction) sp.set("direction", params.direction);
  if (params?.accountStatus) sp.set("accountStatus", params.accountStatus);
  if (params?.dateFrom) sp.set("dateFrom", params.dateFrom);
  if (params?.dateTo) sp.set("dateTo", params.dateTo);
  if (params?.search) sp.set("search", params.search);
  if (params?.sort) sp.set("sort", params.sort);
  const qs = sp.toString();
  return apiRequest<PaginatedResponse<LedgerTransaction>>(
    `${API_ENDPOINTS.ALL_TRANSACTIONS}${qs ? `?${qs}` : ""}`,
  );
}

export async function fetchAuditLogs(params?: {
  page?: number;
  pageSize?: number;
  action?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  sort?: "asc" | "desc";
}): Promise<PaginatedResponse<AuditLogItem>> {
  const sp = new URLSearchParams();
  if (params?.page) sp.set("page", String(params.page));
  if (params?.pageSize) sp.set("pageSize", String(params.pageSize));
  if (params?.action) sp.set("action", params.action);
  if (params?.dateFrom) sp.set("dateFrom", params.dateFrom);
  if (params?.dateTo) sp.set("dateTo", params.dateTo);
  if (params?.search) sp.set("search", params.search);
  if (params?.sort) sp.set("sort", params.sort);
  const qs = sp.toString();
  return apiRequest<PaginatedResponse<AuditLogItem>>(`${API_ENDPOINTS.AUDIT}${qs ? `?${qs}` : ""}`);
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

export async function bulkDismissExceptions(
  ids: string[],
  note?: string,
): Promise<{ dismissedCount: number }> {
  return apiRequest<{ dismissedCount: number }>(`${API_ENDPOINTS.EXCEPTIONS}/bulk-dismiss`, {
    method: "POST",
    body: JSON.stringify({ ids, note }),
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
