"use client";

import { PUBLIC_IMAGES } from "@/constants";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";

const TESTIMONIALS = [
  {
    quote:
      "Ark Treasury turned hundreds of unordered Bank A and Bank B alert emails into a reconciled NGN ledger in seconds, with zero double counting.",
    author: "Gertrude Miigo",
    role: "Head of Treasury Operations",
    image: PUBLIC_IMAGES.TESTIMONIAL_1,
  },
  {
    quote:
      "Quarantining failed attempts and incomplete alerts before they touch our running balances saved our finance team hours of manual spreadsheet checks.",
    author: "Adaora Momah",
    role: "Financial Controller",
    image: PUBLIC_IMAGES.TESTIMONIAL_2,
  },
  {
    quote:
      "Being able to ask the AI Copilot why liquidity dipped and click straight into the raw source bank email gives our board complete audit confidence.",
    author: "Oyinda Bankole",
    role: "Chief Executive Officer",
    image: PUBLIC_IMAGES.TESTIMONIAL_3,
  },
] as const;

export function TestimonialCarousel() {
  const [index, setIndex] = useState(0);
  const current = TESTIMONIALS[index];

  const prev = useCallback(() => {
    setIndex((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length);
  }, []);

  const next = useCallback(() => {
    setIndex((i) => (i + 1) % TESTIMONIALS.length);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % TESTIMONIALS.length);
    }, 10_000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <section className="py-16 overflow-hidden">
      {/* Looping Marquee Header */}
      <div className="w-full overflow-hidden select-none mb-3">
        <div className="animate-marquee">
          <span className="text-5xl sm:text-7xl font-semibold tracking-tight text-surface-dim whitespace-nowrap pr-10">
            Verified Liquidity &amp; Audit Clarity &nbsp; Verified Liquidity &amp; Audit Clarity
            &nbsp;
          </span>
          <span
            aria-hidden="true"
            className="text-5xl sm:text-7xl font-semibold tracking-tight text-surface-dim whitespace-nowrap pr-10"
          >
            Verified Liquidity &amp; Audit Clarity &nbsp; Verified Liquidity &amp; Audit Clarity
            &nbsp;
          </span>
        </div>
      </div>

      {/* Centered Subcaption + Vertical Hairline */}
      <div className="flex flex-col items-center text-center px-4">
        <p className="text-sm sm:text-base font-semibold text-on-surface max-w-xs leading-snug tracking-tight">
          We asked our customers how likely they were to recommend Ark Treasury to their network.
        </p>
        <div className="w-px h-14 bg-outline-variant mt-4" />
      </div>

      {/* Full-Width Dark Showcase (Edge-to-Edge) */}
      <div>
        <div className="relative bg-on-background text-inverse-on-surface px-6 py-16 sm:py-24 overflow-hidden">
          <div className="max-w-5xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 items-center">
            <div className="md:col-span-5 flex justify-center md:justify-end">
              <div className="relative w-64 sm:w-72 h-[360px] sm:h-[400px] rounded-[12px] overflow-hidden border border-outline/20 bg-inverse-surface">
                <Image
                  key={current.image}
                  src={current.image}
                  alt={current.author}
                  fill
                  sizes="288px"
                  className="object-cover object-top"
                />
              </div>
            </div>

            <div className="md:col-span-7 space-y-5 max-w-md mx-auto md:mx-0">
              <blockquote className="text-base sm:text-lg font-normal leading-relaxed text-inverse-on-surface">
                &ldquo;{current.quote}&rdquo;
              </blockquote>
              <div>
                <p className="text-xs font-semibold text-on-primary">{current.author}</p>
                <p className="text-[11px] text-outline">{current.role}</p>
              </div>
            </div>
          </div>

          {/* Bottom-Right Curved Cutout */}
          <svg
            aria-hidden="true"
            viewBox="0 0 360 84"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="pointer-events-none block absolute -bottom-px -right-px w-48 sm:w-72 lg:w-[360px] h-auto text-background"
          >
            <path d="M0 84H360V0H185C138 0 114 14 86 48C64 74 38 84 0 84Z" fill="currentColor" />
          </svg>
        </div>

        {/* Prev / Next Controls */}
        <div className="max-w-7xl mx-auto flex items-center justify-end gap-2 mt-4 px-4 sm:px-6">
          <button
            type="button"
            aria-label="Previous testimonial"
            onClick={prev}
            className="min-h-10 min-w-10 rounded-full bg-surface-container-low hover:bg-surface-container-high border border-outline-variant text-on-surface inline-flex items-center justify-center cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            aria-label="Next testimonial"
            onClick={next}
            className="min-h-10 min-w-10 rounded-full bg-surface-container-low hover:bg-surface-container-high border border-outline-variant text-on-surface inline-flex items-center justify-center cursor-pointer"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </section>
  );
}
