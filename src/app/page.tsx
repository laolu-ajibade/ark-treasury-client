import { HeroActions } from "@/components/landing/hero-actions";
import {
  OpeningBalancesCard,
  ReconciliationMetricsCard,
  UploadAlertEmailCard,
} from "@/components/landing/hero-snapshot-cards";
import { TestimonialCarousel } from "@/components/landing/testimonial-carousel";
import { WorkflowCarousel } from "@/components/landing/workflow-carousel";
import { ArkLogo } from "@/components/shared/ark-logo";
import { PUBLIC_IMAGES, ROUTES } from "@/constants";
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
              <OpeningBalancesCard
                compact
                className="absolute top-4 left-0 z-20 w-[236px] xl:w-[258px]"
              />

              <ReconciliationMetricsCard
                compact
                className="absolute bottom-6 left-0 z-20 w-[232px] xl:w-[252px]"
              />

              <UploadAlertEmailCard
                compact
                className="absolute bottom-24 right-0 z-30 w-[224px] xl:w-[244px]"
              />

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
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <OpeningBalancesCard />
          <ReconciliationMetricsCard />
          <UploadAlertEmailCard />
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
