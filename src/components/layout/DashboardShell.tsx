"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronDown,
  Database,
  FileText,
  LayoutDashboard,
  Lock,
  LogOut,
  Menu,
  PackageCheck,
  ReceiptText,
  ShieldCheck,
  ShoppingCart,
  X,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/components/layout/AuthContext";
import { useToast } from "@/components/ui/Toast";
import {
  canAccessRoute,
  getRouteMeta,
  NAV_ITEMS,
  ROLE_META,
  type NavItemConfig,
} from "@/lib/rbac";
import type { UserRole } from "@/types/database";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<
  NavItemConfig["iconName"],
  React.ComponentType<{ className?: string }>
> = {
  dashboard: LayoutDashboard,
  requisitions: FileText,
  "purchase-orders": ShoppingCart,
  receipts: PackageCheck,
  "ap-invoices": ReceiptText,
  "master-data": Database,
  "audit-logs": ShieldCheck,
};

const ALL_ROLES: UserRole[] = ["staff", "manager", "finance"];

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { session, switchRole, logout } = useAuth();
  const { showToast } = useToast();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [roleMenuOpen, setRoleMenuOpen] = useState(false);

  const activeRole: UserRole = session?.role ?? "manager";
  const roleMeta = ROLE_META[activeRole];
  const routeMeta = getRouteMeta(pathname);
  const hasAccess = canAccessRoute(pathname, activeRole);

  const visibleNavItems = NAV_ITEMS.filter((item) =>
    item.allowedRoles.includes(activeRole)
  );

  const handleRoleSwitch = (nextRole: UserRole) => {
    switchRole(nextRole);
    setRoleMenuOpen(false);
    showToast({
      title: `Switched to ${ROLE_META[nextRole].label} view`,
      description: ROLE_META[nextRole].description,
      tone: "info",
    });
  };

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const sidebarContent = (
    <div className="flex h-full flex-col bg-sidebar text-[#F7F6F2]">
      {/* Brand header */}
      <div className="h-16 px-5 flex items-center justify-between border-b border-white/[0.08] shrink-0">
        <BrandLogo variant="dark" size="sm" />
        <button
          type="button"
          onClick={() => setMobileOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-[#9BA8A6] hover:text-white hover:bg-white/10 transition-colors"
          aria-label="Close navigation menu"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Role indicator strip */}
      <div className="px-4 pt-4 pb-2">
        <div className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-2 flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9BA8A6]">
            Active Role
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#E4BC93]">
            <span className="h-1.5 w-1.5 rounded-full bg-amberwood" />
            {roleMeta.label}
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {visibleNavItems.map((item) => {
          const Icon = ICON_MAP[item.iconName];
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-150",
                isActive
                  ? "bg-primary text-white shadow-sm"
                  : "text-[#B8C4C2] hover:text-white hover:bg-white/[0.06]"
              )}
            >
              {isActive && (
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full bg-amberwood"
                />
              )}
              <Icon
                className={cn(
                  "h-4 w-4 shrink-0",
                  isActive ? "text-white" : "text-[#72B8B9]"
                )}
              />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer / Logout */}
      <div className="p-4 border-t border-white/[0.08] shrink-0">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-xs font-medium text-[#C8D1CF] hover:text-white hover:bg-white/[0.08] transition-colors"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-canvas text-ink overflow-x-hidden">
      {/* Desktop Fixed Sidebar (250px) */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:flex lg:w-[250px] lg:flex-col z-30 border-r border-[#243432]">
        {sidebarContent}
      </aside>

      {/* Tablet / Mobile Slide-over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#172221]/50 backdrop-blur-[2px] animate-fade-in"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-[250px] max-w-[82vw] flex-col shadow-elevated">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-[250px]">
        {/* Top Header (64px) */}
        <header className="sticky top-0 z-20 h-16 bg-surface border-b border-border px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-canvas text-ink hover:bg-subtle transition-colors shrink-0"
              aria-label="Open navigation menu"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.12em] text-muted font-medium truncate">
                <span className="hidden sm:inline">AuraP2P</span>
                <span className="hidden sm:inline text-border">/</span>
                <span className="text-primary truncate">{routeMeta.label}</span>
              </div>
              <p className="text-xs text-muted truncate hidden sm:block">
                {routeMeta.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Role Switcher Demo Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setRoleMenuOpen((open) => !open)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-2.5 sm:px-3 py-1.5 text-xs font-medium transition-colors",
                  roleMeta.badgeClass
                )}
                aria-expanded={roleMenuOpen}
                aria-haspopup="menu"
              >
                <span className="hidden sm:inline text-muted/80 font-normal">
                  Role:
                </span>
                <span className="font-semibold">{roleMeta.label}</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-70" />
              </button>

              {roleMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setRoleMenuOpen(false)}
                    aria-hidden="true"
                  />
                  <div
                    role="menu"
                    className="absolute right-0 mt-2 w-64 z-20 rounded-xl border border-border bg-surface shadow-elevated p-1.5 animate-slide-up"
                  >
                    <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
                      Role Switcher Demo
                    </div>
                    {ALL_ROLES.map((r) => {
                      const meta = ROLE_META[r];
                      const selected = r === activeRole;
                      return (
                        <button
                          key={r}
                          type="button"
                          role="menuitem"
                          onClick={() => handleRoleSwitch(r)}
                          className={cn(
                            "w-full rounded-lg px-2.5 py-2 text-left transition-colors",
                            selected ? "bg-subtle" : "hover:bg-canvas"
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-semibold text-ink">
                              {meta.label}
                            </span>
                            {selected && (
                              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                            )}
                          </div>
                          <p className="mt-0.5 text-[11px] text-muted leading-snug">
                            {meta.description}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>

            {/* User Profile Pill */}
            <div className="hidden md:flex items-center gap-2 rounded-full border border-border bg-canvas px-3 py-1.5">
              <span className="h-5 w-5 rounded-full bg-sidebar text-[#F7F6F2] text-[10px] font-semibold flex items-center justify-center">
                {(session?.fullName ?? "B").charAt(0)}
              </span>
              <span className="text-xs font-medium text-ink max-w-[120px] truncate">
                {session?.fullName ?? roleMeta.demoName}
              </span>
            </div>

            {/* Logout Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={handleLogout}
              className="px-2.5 sm:px-3"
              aria-label="Logout"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </header>

        {/* Main View */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 min-w-0 animate-enter">
          {hasAccess ? (
            children
          ) : (
            <div className="mx-auto max-w-lg mt-12 rounded-2xl border border-border bg-surface p-8 text-center shadow-card">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-status-rejected/10 text-status-rejected">
                <Lock className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-ink">
                Restricted Module
              </h2>
              <p className="mt-2 text-sm text-muted">
                Your current role (<span className="font-semibold text-ink">{roleMeta.label}</span>)
                does not have permission to access <span className="font-medium text-ink">{routeMeta.label}</span>.
                Use the <span className="font-medium text-ink">Role Switcher Demo</span> in the top bar
                to preview an authorized role.
              </p>
              <div className="mt-6 flex items-center justify-center gap-3">
                <Button variant="outline" size="sm" onClick={() => router.push("/")}>
                  Back to Overview
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleRoleSwitch("finance")}
                >
                  Switch to Finance
                </Button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
