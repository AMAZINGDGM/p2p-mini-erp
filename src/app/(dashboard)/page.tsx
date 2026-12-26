"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowUpRight,
  Clock,
  FileClock,
  Landmark,
  ShoppingBag,
  Wallet,
} from "lucide-react";
import { useErpStore } from "@/components/layout/ErpStoreContext";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { cn, formatCurrency } from "@/lib/utils";

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diffMs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export default function DashboardPage() {
  const { departments, requisitions, purchaseOrders, apInvoices, auditLogs } =
    useErpStore();

  const metrics = useMemo(() => {
    const totalSpend = apInvoices
      .filter((i) => i.is_paid)
      .reduce((sum, i) => sum + i.amount, 0);

    const pendingApprovals = requisitions.filter(
      (r) => r.status === "pending_approval"
    ).length;

    const activePos = purchaseOrders.filter(
      (p) => p.status === "issued" || p.status === "received"
    ).length;

    const totalRemainingBudget = departments.reduce(
      (sum, d) => sum + Math.max(d.allocated_budget - d.used_budget, 0),
      0
    );

    return { totalSpend, pendingApprovals, activePos, totalRemainingBudget };
  }, [apInvoices, requisitions, purchaseOrders, departments]);

  const recentLogs = useMemo(() => auditLogs.slice(0, 6), [auditLogs]);

  const kpiCards = [
    {
      label: "Total Spend (Paid Invoices)",
      value: formatCurrency(metrics.totalSpend),
      icon: Wallet,
      accent: "bg-primary/10 text-primary",
      valueClass: "text-ink",
    },
    {
      label: "Pending Approvals",
      value: String(metrics.pendingApprovals),
      icon: FileClock,
      accent: "bg-amberwood/15 text-[#8A5A2F]",
      valueClass: "text-status-pending",
    },
    {
      label: "Active Purchase Orders",
      value: String(metrics.activePos),
      icon: ShoppingBag,
      accent: "bg-primary/10 text-primary",
      valueClass: "text-primary",
    },
    {
      label: "Total Remaining Budget",
      value: formatCurrency(metrics.totalRemainingBudget),
      icon: Landmark,
      accent: "bg-[#0F766E]/10 text-status-approved",
      valueClass: "text-status-approved",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Executive Overview
        </h1>
        <p className="mt-1 text-sm text-muted">
          Procurement-to-Pay control tower — live spend, approvals, and budget discipline.
        </p>
      </div>

      {/* 4 KPI Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {kpiCards.map(({ label, value, icon: Icon, accent, valueClass }) => (
          <Card key={label} className="p-5 hover:shadow-elevated transition-shadow">
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-medium uppercase tracking-wider text-muted leading-snug">
                {label}
              </p>
              <div
                className={cn(
                  "flex h-8 w-8 shrink-0 items-center justify-center rounded-lg",
                  accent
                )}
              >
                <Icon className="h-4 w-4" />
              </div>
            </div>
            <p className={cn("mt-3 text-xl font-semibold erp-amount", valueClass)}>
              {value}
            </p>
          </Card>
        ))}
      </section>

      {/* Main Grid: Budget Breakdown + Recent System Activity */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Allocated vs. Used Budget per Department */}
        <Card className="lg:col-span-7">
          <CardHeader>
            <div>
              <CardTitle>Allocated vs. Used Budget</CardTitle>
              <p className="text-xs text-muted mt-0.5">
                Live utilization by department (IDR)
              </p>
            </div>
            <Link
              href="/master-data"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-primary-hover"
            >
              <span>Manage</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-6">
            {departments.map((dept) => {
              const pct =
                dept.allocated_budget > 0
                  ? Math.min((dept.used_budget / dept.allocated_budget) * 100, 100)
                  : 0;
              const isOver = dept.used_budget > dept.allocated_budget;

              return (
                <div key={dept.id} className="space-y-2">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-subtle px-2 py-0.5 font-mono text-[10px] font-semibold text-ink">
                        {dept.code}
                      </span>
                      <span className="text-sm font-medium text-ink">
                        {dept.name}
                      </span>
                    </div>
                    <div className="text-xs font-mono tabular-nums text-muted">
                      <span className="font-semibold text-ink">
                        {formatCurrency(dept.used_budget)}
                      </span>{" "}
                      / {formatCurrency(dept.allocated_budget)}
                    </div>
                  </div>

                  {/* Bar in Broken White/Sand (#E2DED5) + Muted Tosca (#2C7A7B) */}
                  <div className="h-3 w-full overflow-hidden rounded-full bg-border">
                    <div
                      className={cn(
                        "h-full rounded-full transition-all duration-500",
                        isOver ? "bg-status-rejected" : "bg-primary"
                      )}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-muted">
                    <span className="tabular-nums">
                      {pct.toFixed(1)}% utilized
                    </span>
                    <span className="erp-amount">
                      Remaining:{" "}
                      <span className="text-ink font-medium">
                        {formatCurrency(
                          Math.max(dept.allocated_budget - dept.used_budget, 0)
                        )}
                      </span>
                    </span>
                  </div>
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Recent System Activity */}
        <Card className="lg:col-span-5">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" />
              <CardTitle>Recent System Activity</CardTitle>
            </div>
            <Link
              href="/audit-logs"
              className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:text-primary-hover"
            >
              <span>View all</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentLogs.length === 0 ? (
              <p className="text-sm text-muted py-6 text-center">
                No recent system activity.
              </p>
            ) : (
              recentLogs.map((log) => (
                <div
                  key={log.id}
                  className="flex items-start gap-3 border-b border-border/60 pb-3 last:border-b-0 last:pb-0"
                >
                  <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-subtle text-primary">
                    <Clock className="h-3.5 w-3.5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center justify-between gap-1">
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary">
                        {log.action}
                      </span>
                      <span className="text-[11px] text-muted tabular-nums">
                        {formatRelativeTime(log.created_at)}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-ink leading-snug truncate">
                      {typeof log.metadata?.notes === "string"
                        ? log.metadata.notes
                        : `${log.entity_type} ${log.doc_number ?? ""}`}
                    </p>
                    <div className="mt-0.5 flex items-center gap-2 text-[11px] text-muted">
                      <span>{log.actor_id ?? "System"}</span>
                      {log.doc_number && (
                        <>
                          <span>·</span>
                          <span className="font-mono text-ink/70">
                            {log.doc_number}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
