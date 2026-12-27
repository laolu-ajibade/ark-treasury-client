"use client";

import { PUBLIC_IMAGES } from "@/constants";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";

const WORKFLOW_ITEMS = [
  {
    id: "ledger",
    tag: "ACCOUNT REGISTRY & LEDGER",
    title: "Chronological NGN balances with source email proof.",
    description:
      "Sort verified credits and debits deterministically by WAT timestamp and reference, with direct raw email or screenshot traceability on every row.",
    image: PUBLIC_IMAGES.WORKFLOW_1,
  },
  {
    id: "quarantine",
    tag: "DATA QUALITY QUARANTINE",
    title: "Isolate duplicates, failed attempts, and unreadable alerts.",
    description:
      "Separate forwards, resends, unmapped accounts, and maintenance notices before they touch your running balances, never inventing missing figures.",
    image: PUBLIC_IMAGES.WORKFLOW_2,
  },
  {
    id: "intelligence",
    tag: "GROUNDED AI INTELLIGENCE",
    title: "Ask plain English questions backed by verified records.",
    description:
      "Query inflows, top counterparties, and liquidity floor breaches with clickable citations linking straight to the underlying source record.",
    image: PUBLIC_IMAGES.WORKFLOW_3,
  },
] as const;

export function WorkflowCarousel() {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const scrollToIndex = useCallback((nextIdx: number) => {
    const clamped = Math.max(0, Math.min(WORKFLOW_ITEMS.length - 1, nextIdx));
    setActiveIndex(clamped);
    const container = scrollRef.current;
    if (!container) return;
    const card = container.children[clamped] as HTMLElement | undefined;
    if (card) {
      container.scrollTo({
        left: card.offsetLeft - container.offsetLeft,
        behavior: "smooth",
      });
    }
  }, []);

  useEffect(() => {
    const syncFromHash = () => {
      const hash = window.location.hash.replace("#", "");
      const idx = WORKFLOW_ITEMS.findIndex((item) => item.id === hash);
      if (idx !== -1) {
        scrollToIndex(idx);
      }
    };
    syncFromHash();
    window.addEventListener("hashchange", syncFromHash);
    return () => window.removeEventListener("hashchange", syncFromHash);
  }, [scrollToIndex]);

  return (
    <section id="features" className="py-16 lg:py-24 overflow-hidden space-y-8">
      {/* Centered Header */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4">
          <div className="space-y-4">
            <div className="w-11 h-11 rounded-[10px] bg-primary text-on-primary inline-flex items-center justify-center">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M4 18.5L10.6 5.5C11.15 4.42 12.85 4.42 13.4 5.5L20 18.5"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M7.5 14.5H16.5"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                <path
                  d="M10.2 18.5H13.8"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
              </svg>
            </div>
            <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-on-surface">
              Treasury Workflow
            </h2>
          </div>

          <div className="flex lg:hidden items-center gap-2 shrink-0">
            <button
              type="button"
              aria-label="Previous workflow"
              onClick={() => scrollToIndex(activeIndex - 1)}
              disabled={activeIndex === 0}
              className="min-h-11 min-w-11 rounded-full border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-on-surface inline-flex items-center justify-center cursor-pointer disabled:opacity-40"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Next workflow"
              onClick={() => scrollToIndex(activeIndex + 1)}
              disabled={activeIndex === WORKFLOW_ITEMS.length - 1}
              className="min-h-11 min-w-11 rounded-full border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-on-surface inline-flex items-center justify-center cursor-pointer disabled:opacity-40"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal carousel on mobile/tablet; balanced 3-column grid with minimal side padding on large screens */}
      <div className="w-full px-4 sm:px-6">
        <div
          ref={scrollRef}
          className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-2 lg:grid lg:grid-cols-3 lg:gap-6 lg:overflow-visible lg:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {WORKFLOW_ITEMS.map((item) => (
            <article
              key={item.tag}
              id={item.id}
              className="scroll-mt-20 snap-start shrink-0 w-[85vw] sm:w-[460px] lg:w-auto h-[360px] sm:h-[400px] lg:h-[420px] rounded-[16px] overflow-hidden relative bg-on-background text-on-primary border border-outline-variant"
            >
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="(min-width: 1024px) 380px, 85vw"
                className="object-cover object-center"
              />
              <div className="absolute inset-0 bg-on-background/55" />
              <div className="relative z-10 h-full p-6 sm:p-8 flex flex-col justify-between">
                <p className="text-[11px] font-mono font-semibold uppercase tracking-wider text-on-primary/90">
                  {item.tag}
                </p>
                <div className="space-y-2 max-w-md">
                  <h3 className="text-xl sm:text-2xl font-semibold leading-snug text-on-primary">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-on-primary/85 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
