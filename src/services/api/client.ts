import { API_ENDPOINTS, ROUTES, STORAGE_KEYS } from "@/constants";
import type { AuthTokensResponse, AuthUser } from "@/types";

export const AUTH_SESSION_EVENT = "ark_auth_session_updated";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:4000";

let refreshPromise: Promise<string | null> | null = null;

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(STORAGE_KEYS.ACCESS_TOKEN);
}

export function getStoredToken(): string | null {
  return getAccessToken();
}

export function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const raw = window.localStorage.getItem(STORAGE_KEYS.USER);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
}

export function setAuthSession(session: AuthTokensResponse): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEYS.ACCESS_TOKEN, session.accessToken);
  window.localStorage.setItem(STORAGE_KEYS.REFRESH_TOKEN, session.refreshToken);
  window.localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(session.user));
  window.dispatchEvent(new Event(AUTH_SESSION_EVENT));
}

export function saveStoredUser(user: AuthUser): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  window.dispatchEvent(new Event(AUTH_SESSION_EVENT));
}

export function clearAuthSession(): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEYS.ACCESS_TOKEN);
  window.localStorage.removeItem(STORAGE_KEYS.REFRESH_TOKEN);
  window.localStorage.removeItem(STORAGE_KEYS.USER);
  window.dispatchEvent(new Event(AUTH_SESSION_EVENT));
}

async function refreshAccessTokenSingleFlight(): Promise<string | null> {
  if (typeof window === "undefined") return null;
  if (refreshPromise) return refreshPromise;

  refreshPromise = (async () => {
    const refreshToken = window.localStorage.getItem(STORAGE_KEYS.REFRESH_TOKEN);
    if (!refreshToken) return null;

    try {
      const response = await fetch(`${BASE_URL}${API_ENDPOINTS.AUTH_REFRESH}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });

      if (!response.ok) {
        clearAuthSession();
        return null;
      }

      const json = (await response.json()) as { success: boolean; data: AuthTokensResponse };
      if (!json.success || !json.data?.accessToken) {
        clearAuthSession();
        return null;
      }

      setAuthSession(json.data);
      return json.data.accessToken;
    } catch {
      clearAuthSession();
      return null;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit & { skipAuth?: boolean } = {},
): Promise<T> {
  const { skipAuth = false, headers, ...rest } = options;
  const token = skipAuth ? null : getAccessToken();

  const buildHeaders = (authToken: string | null): HeadersInit => {
    const hasJsonBody = rest.body !== undefined && !(rest.body instanceof FormData);
    return {
      ...(hasJsonBody ? { "Content-Type": "application/json" } : {}),
      ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
      ...(headers ?? {}),
    };
  };

  let response = await fetch(`${BASE_URL}${path}`, {
    ...rest,
    headers: buildHeaders(token),
  });

  if (response.status === 401 && !skipAuth) {
    const newToken = await refreshAccessTokenSingleFlight();
    if (newToken) {
      response = await fetch(`${BASE_URL}${path}`, {
        ...rest,
        headers: buildHeaders(newToken),
      });
    } else if (typeof window !== "undefined") {
      window.location.href = ROUTES.LOGIN;
      throw new Error("Session expired. Please sign in again.");
    }
  }

  const payload = (await response.json().catch(() => null)) as
    | { success: true; data: T }
    | { success?: false; error?: string | { message?: string } }
    | null;

  if (!response.ok || !payload || !("success" in payload && payload.success)) {
    const rawError = payload && "error" in payload ? payload.error : undefined;
    const msg =
      typeof rawError === "string"
        ? rawError
        : rawError?.message || `Request failed with status ${response.status}`;
    throw new Error(msg);
  }

  return payload.data;
}
