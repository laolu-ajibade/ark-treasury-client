"use client";

import { ROUTES } from "@/constants";
import { getStoredToken, getStoredUser } from "@/services/api/client";
import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";

export function HeroActions() {
  const [appHref, setAppHref] = useState<string | null>(null);

  useEffect(() => {
    const token = getStoredToken();
    const user = getStoredUser();
    if (token && user) {
      setAppHref(ROUTES.DASHBOARD);
    }
  }, []);

  if (appHref) {
    return (
      <Link
        href={appHref}
        className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold transition-colors"
      >
        <span>Go to App</span>
        <ArrowRight className="w-4 h-4" />
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Link
        href={ROUTES.LOGIN}
        className="min-h-[44px] inline-flex items-center px-4 py-2 rounded-[10px] border border-on-primary/50 text-xs font-semibold hover:bg-on-primary/10 transition-colors"
      >
        Sign in
      </Link>
      <Link
        href={ROUTES.SIGNUP}
        className="min-h-[44px] inline-flex items-center gap-1.5 px-4 py-2 rounded-[10px] bg-primary-container hover:bg-primary text-on-primary text-xs font-semibold transition-colors"
      >
        <span>Sign up</span>
        <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  );
}
