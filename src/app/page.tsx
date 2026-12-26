import { HeroActions } from "@/components/landing/hero-actions";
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
            <a href="#features" className="hover:opacity-80">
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

        <section className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 pt-12 pb-20 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-6">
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

          <div className="hidden lg:flex lg:col-span-6 justify-end">
            <div className="relative w-full max-w-md h-[540px]">
              <Image
                src={PUBLIC_IMAGES.HERO_LADY}
                alt="Finance executive reviewing Ark Treasury alerts"
                fill
                sizes="448px"
                priority
                className="object-contain object-bottom"
              />
            </div>
          </div>
        </section>

        {/* Bottom-right curved cutout matching Grey hero stage */}
        <svg
          aria-hidden="true"
          viewBox="0 0 420 96"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="pointer-events-none block absolute -bottom-px -right-px z-10 w-56 sm:w-80 lg:w-[420px] h-auto text-background"
        >
          <path d="M0 96H420V0H210C156 0 128 16 98 54C74 84 42 96 0 96Z" fill="currentColor" />
        </svg>
      </div>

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
