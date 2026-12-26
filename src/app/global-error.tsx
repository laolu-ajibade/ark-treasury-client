"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-dvh flex items-center justify-center bg-background text-on-background px-6">
        <div className="max-w-md w-full bg-surface-container-lowest border border-outline-variant rounded-[16px] p-8 text-center">
          <h1 className="text-xl font-semibold text-on-surface mb-2">Application error</h1>
          <p className="text-sm text-on-surface-variant mb-6">
            We encountered a critical rendering error. Please reload to continue.
          </p>
          <button
            type="button"
            onClick={reset}
            className="bg-primary hover:bg-primary-container text-on-primary px-4 py-2.5 rounded-[12px] text-sm font-semibold cursor-pointer"
          >
            Reload application
          </button>
        </div>
      </body>
    </html>
  );
}
