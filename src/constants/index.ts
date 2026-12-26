export const ROUTES = {
  LANDING: "/",
  BLOG: "/blog",
  LOGIN: "/login",
  SIGNUP: "/signup",
  DASHBOARD: "/dashboard",
  TRANSACTIONS: "/transactions",
  ACCOUNTS: "/accounts",
  INGESTION: "/ingestion",
  QUARANTINE: "/quarantine",
  ALERTS: "/alerts",
  COPILOT: "/copilot",
  AUDIT: "/audit",
  SETTINGS: "/settings",
} as const;

export const STORAGE_KEYS = {
  ACCESS_TOKEN: "ark_treasury_access_token",
  REFRESH_TOKEN: "ark_treasury_refresh_token",
  USER: "ark_treasury_user",
} as const;

export const API_ENDPOINTS = {
  AUTH_LOGIN: "/api/v1/auth/login",
  AUTH_SIGNUP: "/api/v1/auth/signup",
  AUTH_VERIFY_OTP: "/api/v1/auth/verify-otp",
  AUTH_RESEND_OTP: "/api/v1/auth/resend-otp",
  AUTH_REFRESH: "/api/v1/auth/refresh",
  AUTH_LOGOUT: "/api/v1/auth/logout",
  AUTH_ME: "/api/v1/auth/me",
  AUTH_PROFILE: "/api/v1/auth/profile",
  AUTH_CHANGE_PASSWORD: "/api/v1/auth/change-password",
  AUTH_AVATAR: "/api/v1/auth/avatar",
  ACCOUNTS: "/api/v1/accounts",
  INGESTION_UPLOAD: "/api/v1/ingestion/upload",
  INGESTION_BATCHES: "/api/v1/ingestion/batches",
  PORTFOLIO_SUMMARY: "/api/v1/transactions/portfolio",
  ALL_TRANSACTIONS: "/api/v1/transactions",
  ACCOUNT_LEDGER: "/api/v1/transactions/account",
  TRANSACTION_SOURCE: "/api/v1/transactions",
  EXCEPTIONS: "/api/v1/exceptions",
  ALERTS: "/api/v1/alerts",
  INTELLIGENCE_SUMMARY: "/api/v1/intelligence/summary",
  INTELLIGENCE_ASK: "/api/v1/intelligence/ask",
  AUDIT: "/api/v1/audit",
} as const;

export const QUERY_KEYS = {
  PORTFOLIO: ["portfolio"] as const,
  ACCOUNTS: ["accounts"] as const,
  BATCHES: ["ingestion-batches"] as const,
  ALL_TRANSACTIONS: (
    page?: number,
    search?: string,
    direction?: string,
    accountStatus?: string,
    sort?: string,
  ) =>
    [
      "all-transactions",
      page ?? 1,
      search ?? "",
      direction ?? "",
      accountStatus ?? "",
      sort ?? "desc",
    ] as const,
  LEDGER: (accountId: string) => ["ledger", accountId] as const,
  SOURCE_EMAIL: (txId: string) => ["source-email", txId] as const,
  EXCEPTIONS: (category?: string, status?: string) =>
    ["exceptions", category ?? "ALL", status ?? "ALL"] as const,
  ALERTS: (status?: string, ruleType?: string) =>
    ["alerts", status ?? "ALL", ruleType ?? "ALL"] as const,
  INTELLIGENCE_SUMMARY: ["intelligence-summary"] as const,
  AUDIT: (page?: number, action?: string, search?: string, sort?: string) =>
    ["audit", page ?? 1, action ?? "ALL", search ?? "", sort ?? "desc"] as const,
} as const;

export const EXCEPTION_CATEGORIES = [
  "DUPLICATE_OR_RESEND",
  "FAILED_ATTEMPT",
  "INCOMPLETE_OR_UNREADABLE",
  "UNMAPPED_ACCOUNT",
  "NON_TRANSACTION_NOTICE",
] as const;

export const EXCEPTION_CATEGORY_LABELS: Record<string, string> = {
  DUPLICATE_OR_RESEND: "Duplicates & Resends",
  FAILED_ATTEMPT: "Failed Attempts",
  INCOMPLETE_OR_UNREADABLE: "Incomplete Amounts",
  UNMAPPED_ACCOUNT: "Unmapped Accounts",
  NON_TRANSACTION_NOTICE: "Service Notices",
};

export const ALERT_STATUS_OPTIONS = ["OPEN", "ACKNOWLEDGED", "RESOLVED"] as const;

export const TOAST_CONFIG = {
  AUTO_DISMISS_MS: 5000,
  DEDUPE_WINDOW_MS: 1500,
  MAX_VISIBLE: 4,
} as const;

export const TABLE_CONFIG = {
  SEARCH_DEBOUNCE_MS: 250,
  DEFAULT_PAGE_SIZE: 50,
  MAX_REFERENCE_LENGTH: 18,
  MAX_COUNTERPARTY_LENGTH: 32,
  MAX_NARRATION_LENGTH: 42,
} as const;

export const CACHE_STALE_MS = {
  DEFAULT: 60_000,
  REALTIME_FEED: 30_000,
  REFERENCE_LOOKUP: 300_000,
} as const;

export const UPLOAD_CONSTRAINTS = {
  MAX_SIZE_BYTES: 10 * 1024 * 1024,
  ALLOWED_EXTENSIONS: [".mbox", ".csv", ".png", ".jpg", ".jpeg", ".webp"],
} as const;

export const PUBLIC_IMAGES = {
  HERO_LADY: "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/ark-treasury/hero-lady.png",
  AUTH_PANEL: "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/ark-treasury/auth-panel.jpg",
  TESTIMONIAL_1:
    "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/ark-treasury/testimonial-1.jpg",
  TESTIMONIAL_2:
    "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/ark-treasury/testimonial-2.jpg",
  TESTIMONIAL_3:
    "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/ark-treasury/testimonial-3.jpg",
  WORKFLOW_1: "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/ark-treasury/workflow-1.jpg",
  WORKFLOW_2: "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/ark-treasury/workflow-2.jpg",
  WORKFLOW_3: "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/ark-treasury/workflow-3.jpg",
  BLOG_WHY_ARK:
    "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/ark-treasury/blog-why-ark-treasury.jpg",
  BLOG_HOW_TO_USE:
    "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/ark-treasury/blog-how-to-use.jpg",
  BLOG_EXPORT_GMAIL:
    "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/ark-treasury/blog-export-gmail.jpg",
  BLOG_EXPORT_OUTLOOK:
    "https://pub-d89922cb03b54e33ae779d915f49c77f.r2.dev/ark-treasury/blog-export-outlook.jpg",
} as const;
