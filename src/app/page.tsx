import { HeroActions } from "@/components/landing/hero-actions";
import { TestimonialCarousel } from "@/components/landing/testimonial-carousel";
import { WorkflowCarousel } from "@/components/landing/workflow-carousel";
import { ArkLogo } from "@/components/shared/ark-logo";
import { PUBLIC_IMAGES, ROUTES } from "@/constants";
import { AlertTriangle, CheckCircle2, FileUp, TrendingUp } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function LandingPage() {
  return (
    <div className="min-h-dvh flex flex-col bg-background text-on-background">
      {/* Top Hero Stage */}
      <div className="relative bg-hero-slate text-on-primary overflow-hidden">
        {/* Mobile background portrait behind hero copy with dark scrim for text contrast */}
        <div className="lg:hidden absolute inset-0 pointer-events-none" aria-hidden="true">
          <Image
            src={PUBLIC_IMAGES.HERO_LADY}
            alt=""
            fill
            sizes="100vw"
            priority
            className="object-cover object-top"
          />
          <div className="absolute inset-0 bg-on-background/65" />
        </div>

        <header className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-5 flex items-center justify-between gap-4">
          <Link href={ROUTES.LANDING}>
            <ArkLogo variant="inverse" />
          </Link>

          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-8 text-sm font-medium"
          >
            <a href="#ledger" className="hover:opacity-80">
              Ledger
            </a>
            <a href="#quarantine" className="hover:opacity-80">
              Quarantine
            </a>
            <a href="#intelligence" className="hover:opacity-80">
              Intelligence
            </a>
            <Link href={ROUTES.BLOG} className="hover:opacity-80">
              Blog
            </Link>
          </nav>

          <HeroActions />
        </header>

        <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-20 lg:pt-8 lg:pb-0 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 space-y-6 lg:pb-12">
            <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight leading-[1.08]">
              Treasury clarity built for real bank exports.
            </h1>
            <p className="text-base text-on-primary/95 max-w-lg leading-relaxed">
              Ingest unordered Nigerian bank alert emails (.mbox or .csv) or email screenshots
              (.png, .jpg, .webp), reconcile NGN running balances in WAT, quarantine bad data, and
              query verified cash flows with citations.
            </p>
            <div className="pt-1">
              <Link
                href={ROUTES.SIGNUP}
                className="min-h-11 inline-flex items-center px-6 py-3 rounded-[10px] bg-primary-container hover:bg-primary text-on-primary text-sm font-medium transition-colors duration-150 ease-out"
              >
                Get started, it&apos;s free
              </Link>
            </div>
          </div>

          <div className="hidden lg:flex lg:col-span-7 justify-end items-end">
            <div className="relative w-full h-[500px] xl:h-[520px]">
              {/* Top-left card: Opening Balances */}
              <div className="absolute top-4 left-0 z-20 w-[228px] xl:w-[248px] rounded-[12px] bg-surface-container-lowest text-on-surface border border-outline-variant p-3.5 shadow-elevated space-y-2.5">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-outline-variant">
                  <span className="text-xs font-semibold text-on-surface">Opening Balances</span>
                  <span className="px-2 py-0.5 rounded-[6px] bg-surface-container-low text-[11px] font-mono font-medium text-on-surface-variant">
                    WAT
                  </span>
                </div>
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-on-surface truncate">Alpha Commodities</p>
                      <p className="text-[10px] font-mono text-on-surface-variant truncate">
                        Wema Bank · ***1234
                      </p>
                    </div>
                    <span className="font-bold tabular-nums text-on-surface shrink-0">
                      ₦8,000,000
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-semibold text-on-surface truncate">Horizon Trading</p>
                      <p className="text-[10px] font-mono text-on-surface-variant truncate">
                        Stanbic Bank · **5678
                      </p>
                    </div>
                    <span className="font-bold tabular-nums text-on-surface shrink-0">
                      ₦15,000,000
                    </span>
                  </div>
                </div>
                <div className="flex items-baseline justify-between gap-2 pt-2 border-t border-outline-variant text-xs">
                  <span className="text-on-surface-variant">Total</span>
                  <span className="font-bold tabular-nums text-on-surface">₦23,000,000</span>
                </div>
              </div>

              {/* Bottom-left card: Reconciliation Metrics */}
              <div className="absolute bottom-6 left-0 z-20 w-[224px] xl:w-[244px] rounded-[12px] bg-surface-container-lowest text-on-surface border border-outline-variant p-3.5 shadow-elevated">
                <p className="text-xs font-semibold text-on-surface mb-2.5">
                  Reconciliation Metrics
                </p>
                <div className="grid grid-cols-2 divide-x divide-outline-variant">
                  <div className="pr-3">
                    <p className="text-[11px] text-on-surface-variant">Verified</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <p className="text-lg font-bold tabular-nums text-success">141</p>
                      <TrendingUp className="w-3.5 h-3.5 text-success" aria-hidden="true" />
                    </div>
                  </div>
                  <div className="pl-3">
                    <p className="text-[11px] text-on-surface-variant">Quarantined</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <p className="text-lg font-bold tabular-nums text-tertiary">53</p>
                      <AlertTriangle className="w-3.5 h-3.5 text-tertiary" aria-hidden="true" />
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-on-surface-variant mt-2.5 pt-2 border-t border-outline-variant">
                  Duplicates &amp; malformed alerts isolated
                </p>
              </div>

              {/* Middle-right card: Upload Alert Email (clear of portrait and bottom cutout) */}
              <div className="absolute bottom-24 right-0 z-30 w-[216px] xl:w-[236px] rounded-[12px] bg-surface-container-lowest text-on-surface border border-outline-variant p-3.5 shadow-elevated space-y-2.5">
                <div className="flex items-start justify-between gap-2.5">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-on-surface">Upload Alert Email</p>
                    <p className="text-[11px] font-mono text-on-surface-variant truncate mt-0.5">
                      .csv · .mbox · .png
                    </p>
                  </div>
                  <span className="w-8 h-8 rounded-[8px] bg-surface-container-low border border-outline-variant text-primary inline-flex items-center justify-center shrink-0">
                    <FileUp className="w-4 h-4" aria-hidden="true" />
                  </span>
                </div>
                <div className="flex items-center gap-1.5 pt-2 border-t border-outline-variant text-[11px] font-medium text-on-surface">
                  <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" aria-hidden="true" />
                  <span>Reconciled deterministically</span>
                </div>
              </div>

              {/* Full-size bottom-anchored portrait */}
              <div className="absolute left-1/2 -translate-x-1/2 bottom-0 w-[340px] xl:w-[380px] h-full pointer-events-none">
                <Image
                  src={PUBLIC_IMAGES.HERO_LADY}
                  alt="Finance executive reviewing Ark Treasury alerts"
                  fill
                  sizes="(min-width: 1280px) 380px, 340px"
                  priority
                  className="object-contain object-bottom"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Bottom-right curved cutout matching Grey hero stage */}
        <svg
          aria-hidden="true"
          viewBox="0 0 420 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="pointer-events-none block absolute -bottom-px -right-px z-20 w-56 sm:w-80 lg:w-[420px] h-auto text-background"
        >
          <path d="M0 96H420V0H210C156 0 128 16 98 54C74 84 42 96 0 96Z" fill="currentColor" />
        </svg>
      </div>

      {/* Mobile & tablet snapshot strip (kept out of mobile hero so above-the-fold stays clean) */}
      <section
        aria-label="Treasury snapshot"
        className="lg:hidden max-w-6xl w-full mx-auto px-4 sm:px-6 pt-8"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-[12px] bg-surface-container-lowest text-on-surface border border-outline-variant p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-outline-variant">
              <span className="text-xs font-semibold text-on-surface">Opening Balances</span>
              <span className="px-2 py-0.5 rounded-[6px] bg-surface-container-low text-[11px] font-mono font-medium text-on-surface-variant">
                WAT
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-2 text-xs">
              <span className="text-on-surface-variant">2 monitored accounts</span>
              <span className="font-bold tabular-nums text-on-surface">₦23,000,000</span>
            </div>
          </div>

          <div className="rounded-[12px] bg-surface-container-lowest text-on-surface border border-outline-variant p-4">
            <p className="text-xs font-semibold text-on-surface mb-2">Reconciliation Metrics</p>
            <div className="grid grid-cols-2 divide-x divide-outline-variant">
              <div className="pr-3">
                <p className="text-[11px] text-on-surface-variant">Verified</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <p className="text-base font-bold tabular-nums text-success">141</p>
                  <TrendingUp className="w-3.5 h-3.5 text-success" aria-hidden="true" />
                </div>
              </div>
              <div className="pl-3">
                <p className="text-[11px] text-on-surface-variant">Quarantined</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <p className="text-base font-bold tabular-nums text-tertiary">53</p>
                  <AlertTriangle className="w-3.5 h-3.5 text-tertiary" aria-hidden="true" />
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[12px] bg-surface-container-lowest text-on-surface border border-outline-variant p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-on-surface">Upload Alert Email</p>
                <p className="text-[11px] font-mono text-on-surface-variant truncate mt-0.5">
                  .csv · .mbox · .png
                </p>
              </div>
              <span className="w-8 h-8 rounded-[8px] bg-surface-container-low border border-outline-variant text-primary inline-flex items-center justify-center shrink-0">
                <FileUp className="w-4 h-4" aria-hidden="true" />
              </span>
            </div>
            <div className="flex items-center gap-1.5 pt-2 border-t border-outline-variant text-[11px] font-medium text-on-surface">
              <CheckCircle2 className="w-3.5 h-3.5 text-success shrink-0" aria-hidden="true" />
              <span>Reconciled deterministically</span>
            </div>
          </div>
        </div>
      </section>

      <WorkflowCarousel />

      <TestimonialCarousel />

      {/* Footer */}
      <footer className="mt-auto bg-on-background text-inverse-on-surface py-12 px-4 sm:px-6">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <p className="text-base font-bold">Ark Treasury</p>
            <p className="text-xs text-outline max-w-md">
              Ark Capital Stage Two Assessment Platform for transaction ingestion, liquidity risk
              monitoring, and grounded financial intelligence (NGN · WAT).
            </p>
          </div>
          <div className="flex items-center gap-6 text-sm">
            <Link href={ROUTES.BLOG} className="hover:opacity-80 transition-opacity">
              Blog
            </Link>
            <Link href={ROUTES.LOGIN} className="hover:opacity-80 transition-opacity">
              Login
            </Link>
            <Link href={ROUTES.SIGNUP} className="hover:opacity-80 transition-opacity">
              Create account
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
