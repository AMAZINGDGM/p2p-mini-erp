"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search, ArrowUpRight } from "lucide-react";
import { useAuth } from "@/components/layout/AuthContext";
import { useErpStore, type PrRecord } from "@/components/layout/ErpStoreContext";
import { Button } from "@/components/ui/Button";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/StatusBadge";
import type { ReqStatus } from "@/types/database";
import { cn, formatCurrency, formatDate } from "@/lib/utils";

const STATUS_FILTERS: Array<{ value: ReqStatus | "all"; label: string }> = [
  { value: "all", label: "All" },
  { value: "draft", label: "Draft" },
  { value: "pending_approval", label: "Pending Approval" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "converted_to_po", label: "Converted to PO" },
];

export default function RequisitionsPage() {
  const { session } = useAuth();
  const { requisitions, getDepartmentById } = useErpStore();

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ReqStatus | "all">("all");

  const isStaff = (session?.role ?? "manager") === "staff";

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return requisitions.filter((req) => {
      if (statusFilter !== "all" && req.status !== statusFilter) return false;
      if (!q) return true;
      const dept = getDepartmentById(req.department_id);
      return (
        req.req_number.toLowerCase().includes(q) ||
        req.title.toLowerCase().includes(q) ||
        req.requester_name.toLowerCase().includes(q) ||
        (dept?.name.toLowerCase().includes(q) ?? false) ||
        (dept?.code.toLowerCase().includes(q) ?? false)
      );
    });
  }, [requisitions, statusFilter, query, getDepartmentById]);

  const columns: DataTableColumn<PrRecord>[] = [
    {
      key: "req_number",
      header: "Document No.",
      render: (row) => (
        <Link
          href={`/requisitions/${row.id}`}
          className="inline-flex items-center gap-1 font-mono text-xs font-medium text-primary hover:text-primary-hover tabular-nums"
        >
          <span>{row.req_number}</span>
          <ArrowUpRight className="h-3 w-3 opacity-70" />
        </Link>
      ),
    },
    {
      key: "title",
      header: "Title",
      render: (row) => (
        <Link
          href={`/requisitions/${row.id}`}
          className="font-medium text-ink hover:text-primary transition-colors block max-w-[260px] truncate"
        >
          {row.title}
        </Link>
      ),
    },
    {
      key: "requester",
      header: "Requester",
      render: (row) => (
        <span className="text-muted text-xs sm:text-sm whitespace-nowrap">
          {row.requester_name}
        </span>
      ),
    },
    {
      key: "department",
      header: "Department",
      render: (row) => {
        const dept = getDepartmentById(row.department_id);
        return (
          <div className="flex items-center gap-2 whitespace-nowrap">
            <span className="rounded bg-subtle px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink">
              {dept?.code ?? "—"}
            </span>
            <span className="text-xs text-muted hidden xl:inline">
              {dept?.name ?? "Unknown"}
            </span>
          </div>
        );
      },
    },
    {
      key: "total_amount",
      header: "Total Est. Amount",
      align: "right",
      render: (row) => (
        <span className="erp-amount text-xs sm:text-sm font-medium text-ink whitespace-nowrap">
          {formatCurrency(row.total_amount)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      align: "center",
      render: (row) => <StatusBadge status={row.status} />,
    },
    {
      key: "created_at",
      header: "Date",
      align: "right",
      render: (row) => (
        <span className="text-xs text-muted whitespace-nowrap tabular-nums">
          {formatDate(row.created_at)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Purchase Requisitions
          </h1>
          <p className="mt-1 text-sm text-muted">
            Track, review, and approve department purchase requests (
            <span className="erp-doc-id">REQ-YYYY-XXXX</span>).
          </p>
        </div>

        {isStaff && (
          <Link href="/requisitions/new">
            <Button variant="primary" size="md">
              <Plus className="h-4 w-4" />
              <span>New Requisition</span>
            </Button>
          </Link>
        )}
      </div>

      {/* Filter & Search Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0">
          {STATUS_FILTERS.map((f) => {
            const active = statusFilter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => setStatusFilter(f.value)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors border",
                  active
                    ? "bg-sidebar text-white border-sidebar"
                    : "bg-surface text-muted border-border hover:text-ink hover:bg-subtle"
                )}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72 shrink-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search REQ no., title, dept..."
            className="w-full rounded-lg border border-border bg-surface pl-9 pr-3 py-2 text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition"
          />
        </div>
      </div>

      {/* Responsive Table */}
      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(row) => row.id}
        emptyMessage="No requisitions match your current filter."
      />
    </div>
  );
}
