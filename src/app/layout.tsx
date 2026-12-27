import { QueryProvider } from "@/components/shared/query-provider";
import { ToastProvider } from "@/components/shared/toast-provider";
import type { Metadata } from "next";
import { Inter, JetBrains_Mono, Montserrat, Poppins } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

const montserrat = Montserrat({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-montserrat",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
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
    <html
      lang="en"
      className={`${inter.variable} ${poppins.variable} ${montserrat.variable} ${jetbrainsMono.variable}`}
    >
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
