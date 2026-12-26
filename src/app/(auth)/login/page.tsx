"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  CheckCircle2,
  FileText,
  PackageCheck,
  ReceiptText,
  ShieldCheck,
  ShoppingCart,
  UserCheck,
  Wallet,
} from "lucide-react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { Button } from "@/components/ui/Button";
import { useAuth } from "@/components/layout/AuthContext";
import { useToast } from "@/components/ui/Toast";
import { ROLE_META } from "@/lib/rbac";
import type { UserRole } from "@/types/database";
import { createClient } from "@/lib/supabase/client";
import { cn } from "@/lib/utils";

const P2P_STEPS = [
  { label: "Requisition", code: "REQ", icon: FileText },
  { label: "Approval", code: "APR", icon: CheckCircle2 },
  { label: "Purchase Order", code: "PO", icon: ShoppingCart },
  { label: "Goods Receipt", code: "RCV", icon: PackageCheck },
  { label: "AP Invoice", code: "INV", icon: ReceiptText },
  { label: "Payment", code: "PAY", icon: Wallet },
];

const DEMO_ROLES: { role: UserRole; icon: React.ComponentType<{ className?: string }> }[] = [
  { role: "staff", icon: UserCheck },
  { role: "manager", icon: ShieldCheck },
  { role: "finance", icon: Wallet },
];

export default function LoginPage() {
  const router = useRouter();
  const { loginAsDemo, syncSupabaseSession } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const navigateToDashboard = (roleLabel: string) => {
    setIsTransitioning(true);
    showToast({
      title: `Signed in as ${roleLabel}`,
      description: "Preparing your AuraP2P workspace...",
      tone: "success",
    });
    window.setTimeout(() => {
      router.push("/");
    }, 260);
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      showToast({
        title: "Missing credentials",
        description: "Please enter both your work email and password.",
        tone: "error",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const hasSupabaseEnv =
        Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
        Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

      if (!hasSupabaseEnv) {
        showToast({
          title: "Supabase not configured",
          description: "Environment variables for Supabase Auth are missing.",
          tone: "error",
        });
        setIsSubmitting(false);
        return;
      }

      const supabase = createClient();
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        showToast({
          title: "Authentication failed",
          description: error.message,
          tone: "error",
        });
        setIsSubmitting(false);
        return;
      }

      const synced = await syncSupabaseSession();
      navigateToDashboard(synced ? ROLE_META[synced.role].label : "User");
    } catch (err) {
      const message = err instanceof Error ? err.message : "Unable to sign in.";
      showToast({
        title: "Sign-in error",
        description: message,
        tone: "error",
      });
      setIsSubmitting(false);
    }
  };

  const handleDemoAccess = (role: UserRole) => {
    loginAsDemo(role);
    navigateToDashboard(ROLE_META[role].label);
  };

  return (
    <main
      className={cn(
        "min-h-screen w-full grid grid-cols-1 lg:grid-cols-12 transition-all duration-250 ease-out",
        isTransitioning ? "opacity-0 translate-y-2" : "opacity-100 translate-y-0"
      )}
    >
      {/* Left Architectural Brand Panel — Deep Charcoal Pine */}
      <section className="relative lg:col-span-5 xl:col-span-6 bg-sidebar text-[#F7F6F2] p-8 sm:p-12 flex flex-col justify-between overflow-hidden">
        {/* Subtle architectural grid texture */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage:
              "linear-gradient(to right, #B47B48 1px, transparent 1px), linear-gradient(to bottom, #B47B48 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />
        {/* Soft corner glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-primary/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-amberwood/15 blur-3xl"
        />

        <div className="relative z-10">
          <BrandLogo variant="dark" size="lg" />
        </div>

        <div className="relative z-10 my-12 lg:my-0 max-w-lg">
          <div className="inline-flex items-center gap-2 rounded-full border border-amberwood/30 bg-amberwood/10 px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-[#E4BC93]">
            <span className="h-1.5 w-1.5 rounded-full bg-amberwood" />
            Epicor Kinetic Workflow Standard
          </div>

          <h1 className="mt-5 text-3xl sm:text-4xl font-semibold tracking-tight leading-tight text-white">
            Precision procurement, from requisition to reconciliation.
          </h1>

          <p className="mt-4 text-sm sm:text-base text-[#B8C4C2] leading-relaxed">
            A calm, high-contrast Procurement-to-Pay Mini ERP engineered for budget
            discipline, role-based approvals, and effortless auditability.
          </p>

          {/* Compact P2P Flow Overview */}
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {P2P_STEPS.map(({ label, code, icon: Icon }, idx) => (
              <div
                key={code}
                className="flex items-center gap-2.5 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2.5 backdrop-blur-sm"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary/20 text-[#72B8B9]">
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0">
                  <div className="font-mono text-[10px] tracking-wider text-amberwood">
                    0{idx + 1} · {code}
                  </div>
                  <div className="truncate text-xs font-medium text-[#EDF1F0]">
                    {label}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-[#8D9C9A] border-t border-white/10 pt-5">
          <span>AuraP2P Enterprise Suite</span>
          <span className="font-mono tabular-nums">IDR · 3-Way Match</span>
        </div>
      </section>

      {/* Right Authentication Panel — Off-White Canvas */}
      <section className="lg:col-span-7 xl:col-span-6 bg-canvas flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md animate-enter">
          <div className="bg-surface border border-border rounded-2xl shadow-elevated p-7 sm:p-8">
            <div className="mb-6">
              <h2 className="text-xl font-semibold tracking-tight text-ink">
                Welcome back
              </h2>
              <p className="mt-1 text-sm text-muted">
                Sign in with Supabase Auth or explore via Quick Demo Access.
              </p>
            </div>

            <form onSubmit={handleEmailLogin} className="space-y-4">
              <div>
                <label
                  htmlFor="email"
                  className="block text-xs font-medium uppercase tracking-wider text-muted mb-1.5"
                >
                  Work Email
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@company.co.id"
                  className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="block text-xs font-medium uppercase tracking-wider text-muted mb-1.5"
                >
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
                />
              </div>

              <Button
                type="submit"
                size="lg"
                isLoading={isSubmitting}
                className="w-full mt-2"
              >
                <span>Sign In to AuraP2P</span>
                {!isSubmitting && <ArrowRight className="h-4 w-4" />}
              </Button>
            </form>

            {/* Quick Demo Access */}
            <div className="mt-7 pt-6 border-t border-border">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                  Quick Demo Access
                </span>
                <span className="text-[11px] font-mono text-amberwood">
                  Instant RBAC Preview
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {DEMO_ROLES.map(({ role, icon: Icon }) => {
                  const meta = ROLE_META[role];
                  return (
                    <button
                      key={role}
                      type="button"
                      onClick={() => handleDemoAccess(role)}
                      className="group flex flex-col items-start rounded-xl border border-border bg-canvas/70 p-3 text-left hover:border-primary/50 hover:bg-surface transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/30"
                    >
                      <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-subtle text-ink group-hover:bg-primary group-hover:text-white transition-colors">
                        <Icon className="h-3.5 w-3.5" />
                      </div>
                      <span className="mt-2.5 text-xs font-semibold text-ink">
                        {meta.label}
                      </span>
                      <span className="text-[11px] text-muted">
                        {meta.shortTitle}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <p className="mt-5 text-center text-xs text-muted">
            Protected by Role-Based Access Control (Staff · Manager · Finance)
          </p>
        </div>
      </section>
    </main>
  );
}
