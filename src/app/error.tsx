"use client";

import { ROUTES } from "@/constants";
import Link from "next/link";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-background px-6">
      <div className="max-w-md w-full bg-surface-container-lowest border border-outline-variant rounded-[16px] p-8 text-center">
        <h1 className="text-xl font-semibold text-on-surface mb-2">Something went wrong</h1>
        <p className="text-sm text-on-surface-variant mb-6">
          {error.message || "An unexpected error occurred while loading this view."}
        </p>
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="bg-primary hover:bg-primary-container text-on-primary px-4 py-2.5 rounded-[12px] text-sm font-semibold cursor-pointer"
          >
            Try again
          </button>
          <Link
            href={ROUTES.DASHBOARD}
            className="bg-surface-container-lowest hover:bg-surface-container-low text-on-surface border border-outline-variant px-4 py-2.5 rounded-[12px] text-sm font-semibold"
          >
            Return to dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
