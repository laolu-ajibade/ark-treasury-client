"use client";

import { ArkLogo } from "@/components/shared/ark-logo";
import { LumiMascot } from "@/components/shared/lumi-mascot";
import { PortalLoadingState } from "@/components/shared/portal-loading-state";
import { ROUTES } from "@/constants";
import { BLOG_POSTS } from "@/constants/blog";
import { usePortalSession } from "@/hooks/usePortalSession";
import { logout } from "@/services/api/auth.service";
import type { DashboardShellProps } from "@/types";
import { getInitials } from "@/utils/text";
import { useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  Bell,
  Building2,
  ChevronDown,
  ClipboardList,
  FileWarning,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  UploadCloud,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

function LumiNavIcon({ className }: { className?: string }) {
  return <LumiMascot size="sm" className={className} />;
}

const NAV_ITEMS = [
  { href: ROUTES.DASHBOARD, label: "Overview", icon: LayoutDashboard },
  { href: ROUTES.TRANSACTIONS, label: "Ledgers & Accounts", icon: Building2 },
  { href: ROUTES.INGESTION, label: "Email Ingestion", icon: UploadCloud },
  { href: ROUTES.QUARANTINE, label: "Quarantine Queue", icon: FileWarning },
  { href: ROUTES.ALERTS, label: "Risk Alerts", icon: AlertTriangle },
  { href: ROUTES.COPILOT, label: "Lumi", icon: LumiNavIcon },
  { href: ROUTES.AUDIT, label: "Audit Log", icon: ClipboardList },
] as const;

export function DashboardShell({ children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isReady } = usePortalSession(true);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [signOutModalOpen, setSignOutModalOpen] = useState(false);
  const [helpModalOpen, setHelpModalOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const profileMenuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      if (window.localStorage.getItem("ark_treasury_sidebar_collapsed") === "1") {
        setSidebarCollapsed(true);
      }
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem("ark_treasury_sidebar_collapsed", next ? "1" : "0");
      } catch {
        // Ignore storage access errors
      }
      return next;
    });
  };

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
        setHelpModalOpen(false);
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
      queryClient.clear();
      router.replace(ROUTES.LOGIN);
    } finally {
      setIsSigningOut(false);
    }
  };

  const initials = getInitials(user?.fullName ?? "Treasury Operator");

  const renderNavContent = (collapsed: boolean) => (
    <div className={`flex flex-col justify-between h-full ${collapsed ? "p-3" : "p-4"}`}>
      <div className="space-y-6">
        {collapsed ? (
          <div className="flex justify-center pt-1">
            <div className="group relative w-9 h-9">
              <Link
                href={ROUTES.DASHBOARD}
                title="Ark Treasury"
                className="block w-9 h-9 rounded-[10px] transition-opacity duration-150 group-hover:opacity-0 group-focus-within:opacity-0 focus-visible:outline-2 focus-visible:outline-primary"
              >
                <ArkLogo variant="primary" compact />
              </Link>

              <button
                type="button"
                onClick={toggleSidebar}
                aria-label="Expand sidebar"
                aria-expanded={false}
                title="Expand sidebar"
                className="hidden lg:inline-flex absolute inset-0 items-center justify-center rounded-[10px] border border-primary bg-surface-container-low text-on-surface hover:text-primary opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 focus-visible:opacity-100 transition-opacity duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-primary"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </button>
            </div>
          </div>
        ) : (
          <div className="flex items-center justify-between gap-2 px-1 pt-1">
            <Link
              href={ROUTES.DASHBOARD}
              title="Ark Treasury"
              className="block shrink-0 focus-visible:outline-2 focus-visible:outline-primary rounded-[10px]"
            >
              <ArkLogo variant="primary" />
            </Link>

            <button
              type="button"
              onClick={toggleSidebar}
              aria-label="Minimize sidebar"
              aria-expanded={true}
              title="Minimize sidebar"
              className="hidden lg:inline-flex h-8 w-8 items-center justify-center rounded-[8px] text-on-surface-variant hover:text-primary hover:bg-surface-container-high transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-primary"
            >
              <PanelLeftClose className="w-4 h-4" />
            </button>
          </div>
        )}

        <nav aria-label="Treasury navigation" className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === ROUTES.DASHBOARD
                ? pathname === ROUTES.DASHBOARD
                : item.href === ROUTES.TRANSACTIONS
                  ? pathname.startsWith(ROUTES.TRANSACTIONS) || pathname.startsWith(ROUTES.ACCOUNTS)
                  : pathname.startsWith(item.href);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? item.label : undefined}
                aria-label={item.label}
                className={`min-h-11 flex items-center rounded-[12px] text-sm font-medium transition-colors duration-150 ease-out ${
                  collapsed ? "justify-center px-0" : "gap-3 px-3 py-2.5"
                } ${
                  active
                    ? "bg-primary text-on-primary"
                    : "text-on-surface hover:bg-surface-container-high hover:text-primary"
                }`}
              >
                <Icon
                  className={`w-4 h-4 shrink-0 ${active ? "text-on-primary" : "text-primary"}`}
                />
                {!collapsed ? <span>{item.label}</span> : null}
              </Link>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-outline-variant">
        <div className="relative group">
          <div
            role="tooltip"
            className="pointer-events-none hidden group-hover:block group-focus-within:block absolute left-0 bottom-full mb-2 w-60 rounded-lg border border-outline-variant bg-on-background text-inverse-on-surface p-3 text-xs leading-relaxed shadow-elevated z-50"
          >
            <p className="font-semibold mb-1">Ark Treasury Quick Guide</p>
            <p className="text-inverse-on-surface/85">
              Upload bank alert exports (.mbox, .csv, or screenshots) to reconcile NGN balances in
              WAT, quarantine bad emails, monitor risk alerts, and ask Lumi. Click for step-by-step
              instructions.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              setHelpModalOpen(true);
            }}
            aria-label="How Ark Treasury works"
            title={collapsed ? "How it works" : undefined}
            className={`w-full min-h-11 flex items-center rounded-[12px] text-sm font-medium text-on-surface hover:bg-surface-container-high hover:text-primary transition-colors cursor-pointer ${
              collapsed ? "justify-center px-0" : "gap-2.5 px-3 py-2"
            }`}
          >
            <HelpCircle className="w-4 h-4 text-primary shrink-0" />
            {!collapsed ? <span>How it works</span> : null}
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh print:min-h-0 flex bg-background text-on-background">
      {/* Desktop Fixed Sidebar */}
      <aside
        className={`hidden lg:block shrink-0 bg-surface-container-low border-r border-outline-variant lg:fixed lg:inset-y-0 lg:left-0 lg:z-30 transition-[width] duration-200 ease-out print:hidden ${
          sidebarCollapsed ? "w-20" : "w-64"
        }`}
      >
        {renderNavContent(sidebarCollapsed)}
      </aside>

      {/* Main Column + Top Header + Mobile Bottom Navigation */}
      <div
        className={`flex-1 flex flex-col min-w-0 transition-[padding] duration-200 ease-out print:pl-0 ${
          sidebarCollapsed ? "lg:pl-20" : "lg:pl-64"
        }`}
      >
        <header className="sticky top-0 z-30 h-14 lg:h-16 px-4 sm:px-6 lg:px-8 bg-surface-container-low/95 lg:bg-background/95 backdrop-blur-xs flex items-center justify-between gap-3 sm:gap-4 print:hidden">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <Link href={ROUTES.DASHBOARD} className="lg:hidden shrink-0" aria-label="Ark Treasury">
              <span className="sm:hidden">
                <ArkLogo variant="primary" compact />
              </span>
              <span className="hidden sm:inline-flex">
                <ArkLogo variant="primary" />
              </span>
            </Link>

            <Link
              href={`${ROUTES.COPILOT}?expanded=1`}
              aria-label="Ask Lumi"
              className="min-h-9 inline-flex items-center gap-2 text-sm font-bold text-primary hover:text-primary-container transition-colors shrink-0"
            >
              <LumiMascot size="sm" />
              <span>Ask Lumi</span>
            </Link>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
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

            <button
              type="button"
              disabled
              aria-label="Notifications (coming soon)"
              title="Notifications (coming soon)"
              className="relative min-h-10 min-w-10 inline-flex items-center justify-center rounded-full text-on-surface-variant/70 cursor-not-allowed"
            >
              <Bell className="w-5 h-5" />
              <span
                aria-hidden="true"
                className="absolute top-1.5 right-1.5 min-w-4 h-4 px-1 rounded-full bg-primary text-on-primary text-[10px] font-bold leading-4 text-center"
              >
                1
              </span>
            </button>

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
              {renderNavContent(false)}
            </div>
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={() => setMobileOpen(false)}
              className="flex-1 bg-on-background/40"
            />
          </div>
        ) : null}

        <main className="flex-1 p-4 pb-24 sm:p-6 sm:pb-24 lg:p-8 print:p-0 print:pb-0 max-w-7xl w-full mx-auto">
          {!isReady ? (
            <PortalLoadingState variant="centered" label="Verifying treasury session..." />
          ) : (
            children
          )}
        </main>

        <nav
          aria-label="Mobile navigation"
          className="lg:hidden print:hidden fixed inset-x-0 bottom-0 z-30 bg-surface-container-lowest border-t border-outline-variant px-2 pb-[env(safe-area-inset-bottom)]"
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
              href={ROUTES.TRANSACTIONS}
              className={`min-h-11 flex flex-col items-center justify-center gap-1 py-1.5 text-[11px] font-medium transition-colors ${
                pathname.startsWith(ROUTES.TRANSACTIONS) || pathname.startsWith(ROUTES.ACCOUNTS)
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

      {helpModalOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-background/40">
          <dialog
            open
            aria-labelledby="help-modal-title"
            className="relative m-0 w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-xl border border-outline-variant bg-surface-container-lowest p-6 shadow-elevated space-y-5 text-on-surface"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="help-modal-title" className="text-base font-semibold text-on-surface">
                  How Ark Treasury works
                </h2>
                <p className="text-xs text-on-surface-variant mt-1">
                  Turn Nigerian bank alert exports into a verified NGN ledger in WAT (UTC+01:00).
                </p>
              </div>
              <button
                type="button"
                aria-label="Close guide"
                onClick={() => setHelpModalOpen(false)}
                className="h-8 w-8 inline-flex items-center justify-center rounded-md text-on-surface-variant hover:bg-surface-container-low cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <ol className="space-y-3 text-xs leading-relaxed">
              <li className="p-3 rounded-lg bg-surface-container-low border border-outline-variant">
                <p className="font-semibold text-on-surface">
                  1. Check registered accounts &amp; thresholds
                </p>
                <p className="text-on-surface-variant mt-0.5">
                  In <strong>Accounts &amp; Ledger</strong>, verify or add bank accounts with their
                  opening balance, liquidity floor, and large-outgoing limit.
                </p>
              </li>
              <li className="p-3 rounded-lg bg-surface-container-low border border-outline-variant">
                <p className="font-semibold text-on-surface">
                  2. Upload an email export or screenshot
                </p>
                <p className="text-on-surface-variant mt-0.5">
                  In <strong>Email Ingestion</strong>, drop a <code>.mbox</code>, <code>.csv</code>,
                  or alert screenshot. Valid alerts post chronologically and duplicates are skipped.
                </p>
              </li>
              <li className="p-3 rounded-lg bg-surface-container-low border border-outline-variant">
                <p className="font-semibold text-on-surface">3. Triage Quarantine Queue</p>
                <p className="text-on-surface-variant mt-0.5">
                  Review isolated noise, failed attempts, or unmapped accounts in{" "}
                  <strong>Quarantine Queue</strong>. Map valid unmapped emails to post them.
                </p>
              </li>
              <li className="p-3 rounded-lg bg-surface-container-low border border-outline-variant">
                <p className="font-semibold text-on-surface">
                  4. Monitor Risk Alerts &amp; Ask Lumi
                </p>
                <p className="text-on-surface-variant mt-0.5">
                  Acknowledge or resolve threshold alerts in <strong>Risk Alerts</strong>, and ask{" "}
                  <strong>Lumi</strong> questions backed by ledger citations.
                </p>
              </li>
            </ol>

            <div className="border-t border-outline-variant pt-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-on-surface-variant">
                  Blog &amp; Export Guides
                </h3>
                <Link
                  href={ROUTES.BLOG}
                  onClick={() => setHelpModalOpen(false)}
                  className="text-xs font-semibold text-primary hover:text-primary-container transition-colors"
                >
                  View all posts
                </Link>
              </div>

              <ul className="space-y-2 text-xs">
                {BLOG_POSTS.map((post) => (
                  <li key={post.slug}>
                    <Link
                      href={`${ROUTES.BLOG}/${post.slug}`}
                      onClick={() => setHelpModalOpen(false)}
                      className="font-semibold text-primary hover:text-primary-container transition-colors"
                    >
                      {post.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setHelpModalOpen(false)}
                className="h-9 px-4 rounded-md bg-primary hover:bg-primary-container text-on-primary text-xs font-semibold cursor-pointer"
              >
                Got it
              </button>
            </div>
          </dialog>
        </div>
      ) : null}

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
