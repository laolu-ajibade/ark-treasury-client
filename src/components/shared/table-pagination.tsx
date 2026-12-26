"use client";

import type { TablePaginationProps } from "@/types";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function TablePagination({
  page,
  totalPages,
  totalItems,
  itemLabel = "records",
  onPageChange,
}: TablePaginationProps) {
  if (totalItems === 0) return null;

  const safePage = Math.min(Math.max(1, page), Math.max(1, totalPages));

  return (
    <div className="border-t border-outline-variant px-4 py-3 flex items-center justify-between text-xs text-on-surface-variant">
      <span className="font-mono">
        Page {safePage} of {Math.max(1, totalPages)} ({totalItems} {itemLabel})
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled={safePage <= 1}
          onClick={() => onPageChange(Math.max(1, safePage - 1))}
          aria-label="Previous page"
          className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
        <button
          type="button"
          disabled={safePage >= totalPages}
          onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
          aria-label="Next page"
          className="h-8 w-8 inline-flex items-center justify-center rounded-md border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
