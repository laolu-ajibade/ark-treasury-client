import { ROUTES } from "@/constants";
import Link from "next/link";

export default function NotFound() {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-background px-6">
      <div className="max-w-md w-full bg-surface-container-lowest border border-outline-variant rounded-[16px] p-8 text-center">
        <p className="font-mono text-sm text-on-surface-variant mb-2">404</p>
        <h1 className="text-xl font-semibold text-on-surface mb-2">Page not found</h1>
        <p className="text-sm text-on-surface-variant mb-6">
          The requested treasury view does not exist or has been moved.
        </p>
        <Link
          href={ROUTES.LANDING}
          className="inline-flex items-center justify-center bg-primary hover:bg-primary-container text-on-primary px-4 py-2.5 rounded-[12px] text-sm font-semibold"
        >
          Back to home
        </Link>
      </div>
    </div>
  );
}
