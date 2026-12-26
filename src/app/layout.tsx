import { QueryProvider } from "@/components/shared/query-provider";
import { ToastProvider } from "@/components/shared/toast-provider";
import type { Metadata } from "next";
import { JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"),
  title: {
    default: "Ark Treasury — Liquidity & Transaction Intelligence",
    template: "%s | Ark Treasury",
  },
  description:
    "Automated bank email ingestion, chronological NGN ledger reconciliation, exception quarantine, and grounded AI financial intelligence.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Ark Treasury — Liquidity & Transaction Intelligence",
    description:
      "Turn unordered bank alert emails into a verified NGN ledger, risk alerts, and cited financial intelligence.",
    type: "website",
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${plusJakarta.variable} ${jetbrainsMono.variable}`}>
      <body
        suppressHydrationWarning
        className="min-h-dvh bg-background text-on-background font-sans antialiased"
      >
        <ToastProvider>
          <QueryProvider>{children}</QueryProvider>
        </ToastProvider>
      </body>
    </html>
  );
}
