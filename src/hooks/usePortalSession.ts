"use client";

import { ROUTES, STORAGE_KEYS } from "@/constants";
import { AUTH_SESSION_EVENT, getAccessToken } from "@/services/api/client";
import type { AuthUser } from "@/types";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";

export function usePortalSession(requireAuth = true): {
  user: AuthUser | null;
  isReady: boolean;
} {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isReady, setIsReady] = useState(false);

  const syncFromStorage = useCallback(() => {
    const token = getAccessToken();
    const rawUser =
      typeof window !== "undefined" ? window.localStorage.getItem(STORAGE_KEYS.USER) : null;

    if (!token || !rawUser) {
      setUser(null);
      if (requireAuth) {
        router.replace(ROUTES.LOGIN);
      } else {
        setIsReady(true);
      }
      return;
    }

    try {
      const parsed = JSON.parse(rawUser) as AuthUser;
      setUser(parsed);
      setIsReady(true);
    } catch {
      setUser(null);
      if (requireAuth) {
        router.replace(ROUTES.LOGIN);
      } else {
        setIsReady(true);
      }
    }
  }, [requireAuth, router]);

  useEffect(() => {
    syncFromStorage();
    window.addEventListener(AUTH_SESSION_EVENT, syncFromStorage);
    return () => {
      window.removeEventListener(AUTH_SESSION_EVENT, syncFromStorage);
    };
  }, [syncFromStorage]);

  return { user, isReady };
}
