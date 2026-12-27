import type { ReactNode } from "react";

export interface ToastMessage {
  id: string;
  type: "success" | "error" | "info";
  title: string;
}

export interface ToastContextValue {
  showToast: (type: ToastMessage["type"], title: string) => void;
  showError: (err: unknown, fallback?: string) => void;
}

export interface StatusBadgeProps {
  status: string;
}

export interface MetricCardProps {
  label: string;
  value: string;
  subtext?: ReactNode;
  tone?: "default" | "success" | "error";
}

export interface SourceEmailDrawerProps {
  transactionId: string | null;
  onClose: () => void;
}

export interface DashboardShellProps {
  children: ReactNode;
}

export interface ArkLogoProps {
  variant?: "primary" | "inverse";
  showSubtitle?: boolean;
  compact?: boolean;
}

export interface AuthPanelProps {
  headline: string;
}

export type SortOrder = "asc" | "desc";

export type PortalLoadingVariant = "dashboard" | "register" | "centered";

export interface PortalLoadingStateProps {
  variant?: PortalLoadingVariant;
  label?: string;
  fullScreen?: boolean;
}

export interface TableFilterOption {
  label: string;
  value: string;
}

export interface TableFilterConfig {
  id: string;
  ariaLabel: string;
  value: string;
  options: TableFilterOption[];
  onChange: (value: string) => void;
}

export interface DataTableToolbarProps {
  sortOrder: SortOrder;
  onToggleSort: () => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
  searchPlaceholder?: string;
  filters?: TableFilterConfig[];
  extraControls?: ReactNode;
  viewAllHref?: string;
  onExport?: () => void;
  onRefresh?: () => Promise<void> | void;
  onReset?: () => void;
}

export interface LedgerServerPagination {
  page: number;
  totalPages: number;
  totalItems: number;
  sortOrder: SortOrder;
  searchQuery: string;
  directionFilter: string;
  accountStatusFilter: string;
  dateFrom?: string;
  dateTo?: string;
  onPageChange: (page: number) => void;
  onToggleSort: () => void;
  onSearchChange: (q: string) => void;
  onDirectionChange: (val: string) => void;
  onAccountStatusChange: (val: string) => void;
  onDateFromChange?: (val: string) => void;
  onDateToChange?: (val: string) => void;
  onReset: () => void;
}

export interface LedgerTableProps {
  transactions: import("./domain").LedgerTransaction[];
  isLoading?: boolean;
  maxVisibleRows?: number;
  viewAllHref?: string;
  onInspectSource: (transactionId: string) => void;
  onRefresh?: () => Promise<void> | void;
  serverPagination?: LedgerServerPagination;
}

export interface ExceptionsTableProps {
  items: import("./domain").ExceptionItem[];
  selectedId?: string | null;
  selectedIds?: Set<string>;
  onToggleSelect?: (id: string) => void;
  onToggleSelectAll?: (ids: string[], checked: boolean) => void;
  onBulkDismiss?: () => void;
  onClearSelection?: () => void;
  isBulkDismissing?: boolean;
  isLoading?: boolean;
  categoryFilter: string;
  statusFilter: string;
  onCategoryChange: (value: string) => void;
  onStatusChange: (value: string) => void;
  onSelect: (item: import("./domain").ExceptionItem) => void;
  onRefresh?: () => Promise<void> | void;
}

export interface AlertsTableProps {
  alerts: import("./domain").RiskAlertItem[];
  isLoading?: boolean;
  statusFilter: string;
  ruleFilter: string;
  onStatusChange: (value: string) => void;
  onRuleChange: (value: string) => void;
  onInspectSource: (transactionId: string) => void;
  onAcknowledge: (id: string) => void;
  onResolve: (id: string) => void;
  isMutating?: boolean;
  onRefresh?: () => Promise<void> | void;
}

export interface TablePaginationProps {
  page: number;
  totalPages: number;
  totalItems: number;
  itemLabel?: string;
  onPageChange: (page: number) => void;
}

export interface BlogPost {
  slug: string;
  category: string;
  readTime: string;
  title: string;
  summary: string;
  imageUrl?: string;
  paragraphs: readonly string[];
}

export interface HighlightedMaskTextProps {
  text: string;
}

export interface DateRangePickerProps {
  from: string;
  to: string;
  onApply: (from: string, to: string) => void;
}

export interface FrancaMascotProps {
  size?: "sm" | "lg" | "md";
  variant?: "idle" | "thinking";
  className?: string;
}
