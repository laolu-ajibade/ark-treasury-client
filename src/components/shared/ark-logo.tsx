import type { ArkLogoProps } from "@/types";

export function ArkMark({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Outer architectural vault arch */}
      <path
        d="M4 18.5L10.6 5.5C11.15 4.42 12.85 4.42 13.4 5.5L20 18.5"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Inner precision ledger crossbar */}
      <path d="M7.5 14.5H16.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
      {/* Treasury balance keystone */}
      <path d="M10.2 18.5H13.8" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function ArkLogo({
  variant = "primary",
  showSubtitle = false,
  compact = false,
}: ArkLogoProps) {
  const markBg =
    variant === "inverse" ? "bg-on-primary text-primary" : "bg-primary text-on-primary";
  const titleColor = variant === "inverse" ? "text-on-primary" : "text-on-surface";
  const subtitleColor = variant === "inverse" ? "text-on-primary/80" : "text-on-surface-variant";

  return (
    <span className="inline-flex items-center gap-2.5">
      <span
        className={`w-9 h-9 rounded-[10px] inline-flex items-center justify-center shrink-0 ${markBg}`}
      >
        <ArkMark size={22} />
      </span>
      {!compact ? (
        <span className="flex flex-col leading-tight">
          <span className={`text-base sm:text-lg font-bold tracking-tight ${titleColor}`}>
            Ark Treasury
          </span>
          {showSubtitle ? (
            <span className={`text-[11px] font-mono ${subtitleColor}`}>WAT · NGN</span>
          ) : null}
        </span>
      ) : null}
    </span>
  );
}
