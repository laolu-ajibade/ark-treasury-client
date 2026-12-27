import { QueryProvider } from "@/components/shared/query-provider";
import { ToastProvider } from "@/components/shared/toast-provider";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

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
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Montserrat:wght@400;500;600;700&family=Poppins:wght@500;600;700&display=swap"
        />
      </head>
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
