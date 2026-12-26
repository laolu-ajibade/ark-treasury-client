import type { MetricCardProps } from "@/types";

export function MetricCard({ label, value, subtext, tone = "default" }: MetricCardProps) {
  const valueToneClass =
    tone === "success" ? "text-success" : tone === "error" ? "text-error" : "text-on-surface";

  return (
    <div className="min-w-0 overflow-hidden bg-surface-container-lowest border border-outline-variant rounded-[16px] p-5 flex flex-col justify-between transition-colors duration-150 ease-out hover:border-primary/40">
      <p className="text-xs font-semibold text-on-surface-variant tracking-wide">{label}</p>
      <p
        className={`text-lg sm:text-xl 2xl:text-[21px] font-bold tracking-tight tabular-nums leading-snug break-words mt-2 ${valueToneClass}`}
      >
        {value}
      </p>
      {subtext ? <p className="text-xs text-on-surface-variant mt-2">{subtext}</p> : null}
    </div>
  );
}
