"use client";

import { ArkLogo } from "@/components/shared/ark-logo";
import { PortalLoadingState } from "@/components/shared/portal-loading-state";
import { ROUTES } from "@/constants";
import { usePortalSession } from "@/hooks/usePortalSession";
import { logout } from "@/services/api/auth.service";
import type { DashboardShellProps } from "@/types";
import { getInitials } from "@/utils/text";
import {
  AlertTriangle,
  Building2,
  ChevronDown,
  FileWarning,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  Sparkles,
  UploadCloud,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const NAV_ITEMS = [
  { href: ROUTES.DASHBOARD, label: "Overview", icon: LayoutDashboard },
  { href: ROUTES.ACCOUNTS, label: "Accounts & Ledger", icon: Building2 },
  { href: ROUTES.INGESTION, label: "Email Ingestion", icon: UploadCloud },
  { href: ROUTES.QUARANTINE, label: "Quarantine Queue", icon: FileWarning },
  { href: ROUTES.ALERTS, label: "Risk Alerts", icon: AlertTriangle },
  { href: ROUTES.COPILOT, label: "AI Intelligence", icon: Sparkles },
] as const;

export function DashboardShell({ children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isReady } = usePortalSession(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [signOutModalOpen, setSignOutModalOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setProfileMenuOpen(false);
        setSignOutModalOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    setIsSigningOut(true);
    try {
      await logout();
      router.replace(ROUTES.LOGIN);
    } finally {
      setIsSigningOut(false);
    }
  };

  const initials = getInitials(user?.fullName ?? "Treasury Operator");

  const navContent = (
    <div className="flex flex-col h-full p-4">
      <div className="space-y-8">
        <Link href={ROUTES.DASHBOARD} className="block px-2 pt-2">
          <ArkLogo variant="primary" />
        </Link>

        <nav aria-label="Treasury navigation" className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === ROUTES.DASHBOARD
                ? pathname === ROUTES.DASHBOARD
                : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`min-h-11 flex items-center gap-3 px-3 py-2.5 rounded-[12px] text-sm font-medium transition-colors duration-150 ease-out ${
                  active
                    ? "bg-primary text-on-primary"
                    : "text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh flex bg-background text-on-background">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 bg-surface-container-low border-r border-outline-variant sticky top-0 h-dvh">
        {navContent}
      </aside>

      {/* Main Column + Top Header + Mobile Bottom Navigation */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 h-14 lg:h-16 px-4 sm:px-6 lg:px-8 bg-surface-container-low/95 lg:bg-background/95 backdrop-blur-xs flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link href={ROUTES.DASHBOARD} className="lg:hidden shrink-0">
              <ArkLogo variant="primary" />
            </Link>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {pathname !== ROUTES.DASHBOARD ? (
              <Link
                href={ROUTES.INGESTION}
                aria-label="Upload email export"
                title="Upload email export"
                className="min-h-10 min-w-10 inline-flex items-center justify-center text-on-surface-variant hover:text-primary transition-colors"
              >
                <UploadCloud className="w-5 h-5" />
              </Link>
            ) : null}

            <Link
              href={ROUTES.COPILOT}
              aria-label="Open AI Intelligence"
              className="lg:hidden min-h-10 min-w-10 inline-flex items-center justify-center rounded-md text-primary hover:bg-surface-container-high transition-colors"
            >
              <Sparkles className="w-5 h-5" />
            </Link>

            <div ref={profileMenuRef} className="relative">
              <button
                type="button"
                aria-expanded={profileMenuOpen}
                aria-haspopup="menu"
                aria-label="Account menu"
                onClick={() => setProfileMenuOpen((prev) => !prev)}
                className="min-h-10 inline-flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full border border-outline-variant bg-surface-container-lowest hover:bg-surface-container transition-colors cursor-pointer"
              >
                <span className="w-8 h-8 rounded-full overflow-hidden bg-primary text-on-primary text-xs font-bold flex items-center justify-center shrink-0">
                  {user?.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.fullName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    initials
                  )}
                </span>
                <span className="hidden sm:inline text-xs font-semibold text-on-surface max-w-[140px] truncate">
                  {user?.fullName ?? "Operator"}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-on-surface-variant shrink-0" />
              </button>

              {profileMenuOpen ? (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-60 rounded-lg border border-outline-variant bg-surface-container-lowest shadow-elevated py-1.5 z-50"
                >
                  <div className="px-3.5 py-2.5 border-b border-outline-variant">
                    <p className="text-xs font-semibold text-on-surface truncate">
                      {user?.fullName ?? "Treasury Operator"}
                    </p>
                    <p className="text-xs text-on-surface-variant truncate mt-0.5">
                      {user?.email ?? ""}
                    </p>
                  </div>

                  <div className="py-1">
                    <Link
                      href={ROUTES.SETTINGS}
                      role="menuitem"
                      onClick={() => setProfileMenuOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-on-surface hover:bg-surface-container-low transition-colors"
                    >
                      <Settings className="w-4 h-4 text-on-surface-variant" />
                      <span>Settings</span>
                    </Link>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        setSignOutModalOpen(true);
                      }}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-error hover:bg-error-container/40 transition-colors cursor-pointer text-left"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign out</span>
                    </button>
                  </div>
                </div>
              ) : null}
            </div>
          </div>
        </header>

        {mobileOpen ? (
          <div className="lg:hidden fixed inset-0 z-40 flex">
            <div className="w-64 bg-surface-container-low border-r border-outline-variant h-dvh">
              {navContent}
            </div>
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setMobileOpen(false)}
              className="flex-1 bg-on-background/40"
            />
          </div>
        ) : null}

        <main className="flex-1 p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8 max-w-7xl w-full mx-auto">
          {!isReady ? (
            <PortalLoadingState variant="centered" label="Verifying treasury session..." />
          ) : (
            children
          )}
        </main>

        <nav
          aria-label="Mobile navigation"
          className="lg:hidden fixed inset-x-0 bottom-0 z-30 bg-surface-container-lowest border-t border-outline-variant px-2 pb-[env(safe-area-inset-bottom)]"
        >
          <div className="grid grid-cols-5 items-end h-16 max-w-md mx-auto">
            <Link
              href={ROUTES.DASHBOARD}
              className={`min-h-11 flex flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-medium transition-colors ${
                pathname === ROUTES.DASHBOARD
                  ? "text-primary font-semibold"
                  : "text-on-surface-variant"
              }`}
            >
              <LayoutDashboard className="w-5 h-5" />
              <span>Overview</span>
            </Link>

            <Link
              href={ROUTES.ACCOUNTS}
              className={`min-h-11 flex flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-medium transition-colors ${
                pathname.startsWith(ROUTES.ACCOUNTS)
                  ? "text-primary font-semibold"
                  : "text-on-surface-variant"
              }`}
            >
              <Building2 className="w-5 h-5" />
              <span>Accounts</span>
            </Link>

            <Link
              href={ROUTES.INGESTION}
              className="flex flex-col items-center justify-end pb-1.5 group"
            >
              <span
                className={`-mt-6 h-13 w-13 rounded-full flex items-center justify-center ring-4 ring-surface-container-lowest shadow-elevated transition-colors ${
                  pathname.startsWith(ROUTES.INGESTION)
                    ? "bg-primary-container text-on-primary"
                    : "bg-primary text-on-primary group-hover:bg-primary-container"
                }`}
              >
                <UploadCloud className="w-6 h-6" />
              </span>
              <span className="mt-1 text-[11px] font-semibold text-primary">Upload</span>
            </Link>

            <Link
              href={ROUTES.ALERTS}
              className={`min-h-11 flex flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-medium transition-colors ${
                pathname.startsWith(ROUTES.ALERTS)
                  ? "text-primary font-semibold"
                  : "text-on-surface-variant"
              }`}
            >
              <AlertTriangle className="w-5 h-5" />
              <span>Alerts</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Open more navigation"
              className={`min-h-11 flex flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-medium cursor-pointer transition-colors ${
                mobileOpen ? "text-primary font-semibold" : "text-on-surface-variant"
              }`}
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              <span>More</span>
            </button>
          </div>
        </nav>
      </div>

      {signOutModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-background/40">
          <dialog
            open
            aria-labelledby="signout-modal-title"
            className="relative m-0 w-full max-w-sm rounded-xl border border-outline-variant bg-surface-container-lowest p-6 shadow-elevated space-y-4 text-on-surface"
          >
            <div className="space-y-1.5">
              <h2 id="signout-modal-title" className="text-base font-semibold text-on-surface">
                Sign out of Ark Treasury?
              </h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                You will need to sign in again to access your treasury ledger, alerts, and AI
                briefings.
              </p>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                disabled={isSigningOut}
                onClick={() => setSignOutModalOpen(false)}
                className="h-9 px-4 rounded-md border border-outline-variant bg-surface-container-lowest hover:bg-surface-container-low text-xs font-semibold text-on-surface cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSigningOut}
                onClick={handleLogout}
                className="h-9 px-4 rounded-md bg-error hover:bg-error/90 text-on-error text-xs font-semibold cursor-pointer disabled:opacity-50"
              >
                {isSigningOut ? "Signing out..." : "Sign out"}
              </button>
            </div>
          </dialog>
        </div>
      ) : null}
    </div>
  );
}
