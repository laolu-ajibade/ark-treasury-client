export interface AccountItem {
  id: string;
  entityName: string;
  bankName: string;
  senderDomains: string[];
  accountMask: string;
  aliases: string[];
  currency: string;
  openingBalance: number;
  openingBalanceAsOf: string;
  liquidityFloor: number;
  largeOutgoingThreshold: number;
  estimatedBalance: number;
  bankReportedBalance: number | null;
  variance: number | null;
  transactionCount: number;
  openAlertsCount: number;
}

export interface CreateAccountPayload {
  entityName: string;
  bankName: string;
  senderDomains: string[];
  accountMask: string;
  aliases: string[];
  openingBalance: number;
  liquidityFloor: number;
  largeOutgoingThreshold: number;
}

export interface UpdateAccountPayload {
  entityName?: string;
  openingBalance?: number;
  liquidityFloor?: number;
  largeOutgoingThreshold?: number;
}

export interface IngestionBatch {
  id: string;
  filename: string;
  format: string;
  status: string;
  totalEmails: number;
  postedCount: number;
  quarantinedCount: number;
  skippedDuplicateCount: number;
  errorMessage: string | null;
  createdAt: string;
  completedAt: string | null;
}

export interface PortfolioSummary {
  totalEstimatedBalance: number;
  totalBankReportedBalance: number | null;
  totalVariance: number | null;
  totalInflows: number;
  totalOutflows: number;
  netCashFlow: number;
  verifiedTransactionCount: number;
  openAlertsCount: number;
  openExceptionsCount: number;
  exceptionBreakdown: Array<{ category: string; count: number }>;
  dailyTrends: Array<{
    dateWat: string;
    inflows: number;
    outflows: number;
    netCashFlow: number;
  }>;
  cashFlowForecast: {
    activeDays: number;
    avgDailyInflow: number;
    avgDailyOutflow: number;
    avgDailyNet: number;
    projected7DayNet: number;
    projected30DayNet: number;
    projected30DayBalance: number;
  };
  adaptiveAnomalies: Array<{
    transactionId: string;
    reference: string;
    accountName: string;
    amount: number;
    baselineAverage: number;
    ratio: number;
    timestampWat: string;
  }>;
  loanRepayments: {
    totalRepaid: number;
    repaymentCount: number;
    latestRepaymentAtWat: string | null;
    items: Array<{
      transactionId: string;
      reference: string;
      accountName: string;
      counterparty: string;
      amount: number;
      direction: "CREDIT" | "DEBIT";
      timestampWat: string;
    }>;
  };
  accounts: Array<{
    id: string;
    entityName: string;
    bankName: string;
    accountMask: string;
    openingBalance: number;
    inflows: number;
    outflows: number;
    estimatedBalance: number;
    bankReportedBalance: number | null;
    variance: number | null;
    liquidityFloor: number;
    headroom: number;
    largeOutgoingThreshold: number;
    openAlertsCount: number;
  }>;
}

export interface LedgerTransaction {
  id: string;
  accountId: string;
  accountName: string;
  bankName: string;
  accountMask: string;
  accountIsDeleted: boolean;
  rawEmailId: string;
  batchId: string;
  reference: string;
  direction: "CREDIT" | "DEBIT";
  amount: number;
  currency: string;
  counterparty: string;
  narration: string;
  businessCategory: string;
  transactionTimeUtc: string;
  transactionTimeWat: string;
  bankReportedBalance: number | null;
  estimatedRunningBalance: number;
  hasRiskAlert: boolean;
}

export interface SourceEmailDetail {
  transactionId: string | null;
  rawEmailId: string;
  batchId: string;
  messageId: string | null;
  fromAddress: string;
  toAddress: string | null;
  subject: string;
  rawDateHeader: string;
  sentAtUtc: string;
  sentAtWat: string;
  mimeType: string;
  rawTextBody: string;
  rawHtmlBody: string | null;
  rawHeaders: string | null;
}

export interface ExceptionItem {
  id: string;
  rawEmailId: string;
  batchId: string;
  category: string;
  status: string;
  reason: string;
  extractedPartialJson: unknown;
  resolutionNote: string | null;
  resolvedAt: string | null;
  createdAt: string;
  email: {
    messageId: string | null;
    fromAddress: string;
    subject: string;
    sentAtWat: string;
    mimeType: string;
    rawTextBody: string;
    rawHtmlBody: string | null;
  };
}

export interface RiskAlertItem {
  id: string;
  accountId: string;
  accountName: string;
  accountMask: string;
  accountIsDeleted: boolean;
  transactionId: string | null;
  transactionReference: string | null;
  ruleType: string;
  severity: string;
  status: string;
  thresholdValue: number;
  observedValue: number;
  message: string;
  triggeredAtUtc: string;
  triggeredAtWat: string;
  acknowledgedAt: string | null;
  resolvedAt: string | null;
  operatorNote: string | null;
}

export interface AuditLogItem {
  id: string;
  actorId: string | null;
  actorEmail: string | null;
  action: string;
  entityType: string;
  entityId: string;
  metadataJson: Record<string, unknown> | null;
  createdAt: string;
  createdAtWat: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CounterpartyInsight {
  counterparty: string;
  direction: "CREDIT" | "DEBIT";
  totalAmount: number;
  transactionCount: number;
}

export interface IntelligenceSummary {
  generatedAtWat: string;
  totalEstimatedBalance: number;
  totalBankReportedBalance: number | null;
  totalInflows: number;
  totalOutflows: number;
  netCashFlow: number;
  openAlertsCount: number;
  openExceptionsCount: number;
  topInflowCounterparties: CounterpartyInsight[];
  topOutflowCounterparties: CounterpartyInsight[];
  accountHighlights: Array<{
    accountId: string;
    entityName: string;
    accountMask: string;
    estimatedBalance: number;
    liquidityFloor: number;
    minBalanceObserved: number;
    maxBalanceObserved: number;
    openAlertsCount: number;
  }>;
  narrativeSummary: string;
  sourceMode: "gemini" | "deterministic";
}

export interface IntelligenceCitation {
  transactionId: string;
  accountId: string;
  accountName: string;
  reference: string;
  direction: "CREDIT" | "DEBIT";
  amount: string;
  timestampWat: string;
}

export interface IntelligenceAnswer {
  question: string;
  answer: string;
  citations: IntelligenceCitation[];
  sourceMode: "gemini" | "deterministic";
}
