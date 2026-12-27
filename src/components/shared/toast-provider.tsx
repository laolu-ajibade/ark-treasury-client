"use client";

import { TOAST_CONFIG } from "@/constants";
import type { ToastContextValue, ToastMessage } from "@/types";
import { isExternalOrBenignBrowserError, toUserFriendlyError } from "@/utils/error";
import { X } from "lucide-react";
import {
  type ReactNode,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

type ToastListener = (type: ToastMessage["type"], title: string) => void;

const listeners = new Set<ToastListener>();

export function emitGlobalToast(type: ToastMessage["type"], title: string): void {
  for (const listener of listeners) {
    listener(type, title);
  }
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const recentRef = useRef<Map<string, number>>(new Map());

  const showToast = useCallback((type: ToastMessage["type"], title: string) => {
    const normalized = title.trim();
    if (!normalized) return;

    const dedupeKey = `${type}:${normalized}`;
    const now = Date.now();
    const lastShown = recentRef.current.get(dedupeKey);
    if (lastShown && now - lastShown < TOAST_CONFIG.DEDUPE_WINDOW_MS) {
      return;
    }
    recentRef.current.set(dedupeKey, now);

    const id = `${now}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [
      ...prev.slice(-(TOAST_CONFIG.MAX_VISIBLE - 1)),
      { id, type, title: normalized },
    ]);

    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, TOAST_CONFIG.AUTO_DISMISS_MS);
  }, []);

  const showError = useCallback(
    (err: unknown, fallback?: string) => {
      showToast("error", toUserFriendlyError(err, fallback));
    },
    [showToast],
  );

  useEffect(() => {
    listeners.add(showToast);

    const onUnhandledRejection = (event: PromiseRejectionEvent) => {
      const reason = event.reason;
      if (reason instanceof Error && reason.name === "AbortError") {
        return;
      }
      if (isExternalOrBenignBrowserError(reason)) {
        return;
      }
      showError(reason, "An unexpected background error occurred.");
    };

    const onWindowError = (event: ErrorEvent) => {
      if (event.error instanceof Error && event.error.name === "AbortError") {
        return;
      }
      if (!event.filename && event.lineno === 0 && event.colno === 0) {
        return;
      }
      if (
        isExternalOrBenignBrowserError(
          event.error ?? event.message,
          event.filename,
          window.location.origin,
        )
      ) {
        return;
      }
      showError(event.error ?? event.message, "An unexpected application error occurred.");
    };

    window.addEventListener("unhandledrejection", onUnhandledRejection);
    window.addEventListener("error", onWindowError);

    return () => {
      listeners.delete(showToast);
      window.removeEventListener("unhandledrejection", onUnhandledRejection);
      window.removeEventListener("error", onWindowError);
    };
  }, [showToast, showError]);

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast, showError }}>
      {children}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full px-4 sm:px-0 pointer-events-none"
      >
        {toasts.map((toast) => {
          const style =
            toast.type === "error"
              ? "bg-error-container text-on-error-container border-error/30"
              : toast.type === "success"
                ? "bg-surface-container-lowest text-success border-success/30"
                : "bg-inverse-surface text-inverse-on-surface border-outline-variant";

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-center justify-between gap-3 px-4 py-3 rounded-[12px] border shadow-elevated text-sm font-medium ${style}`}
            >
              <span>{toast.title}</span>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismiss(toast.id)}
                className="p-1 rounded-md hover:opacity-75 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}
