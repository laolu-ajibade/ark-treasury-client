import { ArkLogo } from "@/components/shared/ark-logo";
import type { PortalLoadingStateProps } from "@/types";

export function PortalLoadingState({
  variant = "centered",
  label = "Loading treasury workspace...",
  fullScreen = false,
}: PortalLoadingStateProps) {
  if (variant === "dashboard") {
    return (
      <div className="space-y-6" aria-busy="true" aria-label={label}>
        <div className="h-8 w-56 rounded-[10px] bg-surface-container-high" />
        <div className="rounded-[12px] border border-outline-variant bg-surface-container-lowest overflow-hidden">
          <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-x lg:divide-y-0 divide-outline-variant">
            {[1, 2, 3, 4].map((slot) => (
              <div key={slot} className="p-5 space-y-3">
                <div className="h-3.5 w-28 rounded bg-surface-container-high" />
                <div className="h-7 w-36 rounded bg-surface-container-low" />
                <div className="h-3 w-24 rounded bg-surface-container-low" />
              </div>
            ))}
          </div>
        </div>
        <div className="rounded-[12px] border border-outline-variant bg-surface-container-lowest overflow-hidden">
          <div className="h-12 bg-surface-container-low border-b border-outline-variant px-4 flex items-center justify-between">
            <div className="h-4 w-44 rounded bg-surface-container-high" />
            <div className="h-4 w-20 rounded bg-surface-container-high" />
          </div>
          <div className="divide-y divide-outline-variant">
            {[1, 2, 3].map((row) => (
              <div key={row} className="px-4 py-4 flex items-center justify-between gap-4">
                <div className="h-4 w-48 rounded bg-surface-container-low" />
                <div className="h-4 w-24 rounded bg-surface-container-high" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (variant === "register") {
    return (
      <div
        className="rounded-[12px] border border-outline-variant bg-surface-container-lowest overflow-hidden"
        aria-busy="true"
        aria-label={label}
      >
        <div className="h-14 bg-surface-container-low border-b border-outline-variant px-4 flex items-center justify-between">
          <div className="h-8 w-64 rounded-[8px] bg-surface-container-high" />
          <div className="h-8 w-24 rounded-[8px] bg-surface-container-high" />
        </div>
        <div className="divide-y divide-outline-variant">
          {[1, 2, 3, 4, 5].map((row) => (
            <div key={row} className="px-4 py-4 flex items-center justify-between gap-4">
              <div className="h-4 w-40 rounded bg-surface-container-low" />
              <div className="h-4 w-56 rounded bg-surface-container-low hidden sm:block" />
              <div className="h-4 w-24 rounded bg-surface-container-high" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center gap-3 ${
        fullScreen ? "min-h-dvh" : "min-h-[50vh]"
      }`}
      aria-busy="true"
    >
      <ArkLogo variant="primary" />
      <p className="text-xs font-medium text-on-surface-variant">{label}</p>
    </div>
  );
}
