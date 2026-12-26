"use client";

import { PUBLIC_IMAGES, ROUTES } from "@/constants";
import type { AuthPanelProps } from "@/types";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

const ROTATING_STATEMENTS = [
  "Monitor NGN liquidity and trace every alert",
  "Turn messy bank exports into one clean ledger",
  "Quarantine failed transfers before balances drift",
  "Catch liquidity floor breaches the moment they hit",
  "Ask your AI copilot with instant source email proof",
] as const;

export function AuthPanel({ headline }: AuthPanelProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setIndex((i) => (i + 1) % ROTATING_STATEMENTS.length);
    }, 5_000);
    return () => window.clearInterval(timer);
  }, []);

  const activeText = index === 0 && headline ? headline : ROTATING_STATEMENTS[index];

  return (
    <div className="hidden lg:block lg:col-span-5 p-4">
      <div className="relative h-full min-h-[600px] rounded-[24px] overflow-hidden bg-on-background">
        <Image
          src={PUBLIC_IMAGES.AUTH_PANEL}
          alt="Ark Treasury operator"
          fill
          sizes="(min-width: 1024px) 40vw, 100vw"
          priority
          className="object-cover"
        />

        {/* Top-left curved white cutout + crisp break stroke + larger Ark Treasury mark */}
        <svg
          aria-hidden="true"
          viewBox="0 0 148 108"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="pointer-events-none absolute top-0 left-0 z-10 w-[148px] h-[108px] text-surface-container-lowest"
        >
          <path d="M0 0H148C118 0 102 16 86 48C70 80 48 96 0 96V0Z" fill="currentColor" />
          <path
            d="M148 0.75C118 0.75 102 16.5 86 48C70 79.5 48 95.25 0 95.25"
            stroke="var(--color-outline-variant)"
            strokeWidth="1.5"
          />
        </svg>

        <Link
          href={ROUTES.LANDING}
          aria-label="Back to Ark Treasury home"
          className="absolute top-3 left-3 z-20 w-14 h-14 rounded-[14px] bg-primary hover:bg-primary-container text-on-primary inline-flex items-center justify-center transition-colors duration-150 ease-out"
        >
          <svg
            width="30"
            height="30"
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
        </Link>

        {/* Smooth bottom gradient scrim fading seamlessly into solid dark */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-72 bg-on-background [mask-image:linear-gradient(to_bottom,transparent_0%,black_58%)] z-10"
        />

        <div className="absolute inset-x-0 bottom-0 p-8 text-on-primary z-20">
          <p key={index} className="text-2xl font-semibold leading-snug animate-fade-up">
            {activeText}
          </p>
          <p className="text-xs text-on-primary/70 mt-4 flex items-center gap-3">
            <span>© Ark Treasury. 2026</span>
            <span aria-hidden="true" className="text-on-primary/40">
              |
            </span>
            <span>Help Center</span>
            <span aria-hidden="true" className="text-on-primary/40">
              |
            </span>
            <span>Terms of Service</span>
          </p>
        </div>
      </div>
    </div>
  );
}
