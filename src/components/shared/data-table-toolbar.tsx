"use client";

import { TABLE_CONFIG } from "@/constants";
import type { DataTableToolbarProps } from "@/types";
import { ArrowRight, ArrowUpDown, ChevronDown, Download, RotateCcw, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";

export function DataTableToolbar({
  sortOrder,
  onToggleSort,
  searchQuery,
  onSearchChange,
  searchPlaceholder = "Search records...",
  filters = [],
  extraControls,
  viewAllHref,
  onExport,
  onRefresh,
  onReset,
}: DataTableToolbarProps) {
  const [localSearch, setLocalSearch] = useState(searchQuery ?? "");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const onSearchChangeRef = useRef(onSearchChange);
  onSearchChangeRef.current = onSearchChange;

  useEffect(() => {
    setLocalSearch(searchQuery ?? "");
  }, [searchQuery]);

  useEffect(() => {
    if (!onSearchChangeRef.current) return;
    if (localSearch === (searchQuery ?? "")) return;
    const timer = window.setTimeout(() => {
      onSearchChangeRef.current?.(localSearch);
    }, TABLE_CONFIG.SEARCH_DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [localSearch, searchQuery]);

  const handleResetAndRefresh = async () => {
    setLocalSearch("");
    onReset?.();
    if (!onRefresh) return;
    setIsRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setIsRefreshing(false);
    }
  };

  return (
    <div className="border-b border-outline-variant px-3 sm:px-4 py-3 flex flex-wrap xl:flex-nowrap items-center gap-2">
      {/* Sort + Search */}
      <div className="flex items-center gap-2 flex-1 min-w-[180px] sm:max-w-[260px] xl:max-w-xs order-1">
        <button
          type="button"
          onClick={onToggleSort}
          aria-label={`Sort ${sortOrder === "desc" ? "oldest first" : "newest first"}`}
          title={sortOrder === "desc" ? "Newest first (click for oldest first)" : "Oldest first"}
          className={`h-9 w-8 shrink-0 inline-flex items-center justify-center rounded-md transition-colors cursor-pointer ${
            sortOrder === "asc"
              ? "text-primary bg-primary/10"
              : "text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low"
          }`}
        >
          <ArrowUpDown className="w-4 h-4" />
        </button>

        {onSearchChange ? (
          <div className="relative flex-1 min-w-0">
            <Search className="w-4 h-4 text-outline absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              aria-label={searchPlaceholder}
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full h-9 pl-8 pr-2.5 rounded-md border border-outline-variant bg-surface-container-low text-xs text-on-surface placeholder:text-on-surface-variant/70 focus:outline-none"
            />
          </div>
        ) : null}
      </div>

      {/* Filters + Extra Controls */}
      {filters.length > 0 || extraControls ? (
        <div className="flex flex-wrap xl:flex-nowrap items-center gap-2 w-full sm:w-auto sm:flex-1 order-3 sm:order-2">
          {filters.map((filter) => (
            <div
              key={filter.id}
              className="relative flex-1 sm:flex-initial min-w-[120px] sm:min-w-0"
            >
              <select
                aria-label={filter.ariaLabel}
                value={filter.value}
                onChange={(e) => filter.onChange(e.target.value)}
                className="w-full sm:w-auto h-9 appearance-none rounded-md border border-outline-variant bg-surface-container-low pl-3 pr-8 text-xs font-medium text-on-surface cursor-pointer hover:bg-surface-container transition-colors focus:outline-none"
              >
                {filter.options.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-on-surface-variant pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
            </div>
          ))}

          {extraControls}
        </div>
      ) : null}

      {/* Right Controls */}
      <div className="flex items-center gap-1.5 shrink-0 order-2 sm:order-3 ml-auto">
        {viewAllHref ? (
          <Link
            href={viewAllHref}
            className="h-9 inline-flex items-center gap-1.5 px-3 rounded-md border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-xs font-semibold text-on-surface"
          >
            <span>View all</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        ) : null}

        {onExport ? (
          <button
            type="button"
            onClick={onExport}
            title="Export CSV"
            aria-label="Export CSV"
            className="h-9 w-8 inline-flex items-center justify-center rounded-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
          </button>
        ) : null}

        <button
          type="button"
          onClick={handleResetAndRefresh}
          disabled={isRefreshing}
          title="Reset filters and refresh"
          aria-label="Reset filters and refresh"
          className="h-9 w-8 inline-flex items-center justify-center rounded-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container-low transition-colors cursor-pointer disabled:opacity-50"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
