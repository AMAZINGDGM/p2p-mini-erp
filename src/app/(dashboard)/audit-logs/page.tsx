"use client";

import React, { useMemo, useState } from "react";
import { Search, ShieldCheck } from "lucide-react";
import { useErpStore } from "@/components/layout/ErpStoreContext";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import type { AuditLog } from "@/types/database";
import { cn, formatDate } from "@/lib/utils";

const ENTITY_FILTERS = [
  { value: "ALL", label: "ALL" },
  { value: "PR", label: "PR" },
  { value: "PO", label: "PO" },
  { value: "RCV", label: "RECEIPT" },
  { value: "INV", label: "INVOICE" },
];

export default function AuditLogsPage() {
  const { auditLogs } = useErpStore();
  const [entityFilter, setEntityFilter] = useState("ALL");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return auditLogs.filter((log) => {
      if (entityFilter !== "ALL" && log.entity_type !== entityFilter) {
        return false;
      }
      if (!q) return true;
      const notes = typeof log.metadata?.notes === "string" ? log.metadata.notes : "";
      return (
        log.action.toLowerCase().includes(q) ||
        (log.actor_id?.toLowerCase().includes(q) ?? false) ||
        (log.doc_number?.toLowerCase().includes(q) ?? false) ||
        notes.toLowerCase().includes(q)
      );
    });
  }, [auditLogs, entityFilter, query]);

  const columns: DataTableColumn<AuditLog>[] = [
    {
      key: "created_at",
      header: "Timestamp",
      render: (row) => (
        <span className="font-mono text-xs text-muted tabular-nums whitespace-nowrap">
          {formatDate(row.created_at, {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      ),
    },
    {
      key: "actor",
      header: "Actor",
      render: (row) => (
        <span className="text-sm font-medium text-ink whitespace-nowrap">
          {row.actor_id ?? "System"}
        </span>
      ),
    },
    {
      key: "action",
      header: "Action",
      render: (row) => (
        <span className="inline-flex items-center rounded-full border border-primary/25 bg-primary/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-primary whitespace-nowrap">
          {row.action}
        </span>
      ),
    },
    {
      key: "doc_number",
      header: "Document Ref",
      render: (row) => (
        <span className="erp-doc-id text-ink font-medium whitespace-nowrap">
          {row.doc_number ?? "—"}
        </span>
      ),
    },
    {
      key: "notes",
      header: "Notes",
      render: (row) => (
        <span className="text-xs text-muted block max-w-md truncate">
          {typeof row.metadata?.notes === "string" ? row.metadata.notes : "—"}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-start gap-3">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-sidebar text-[#72B8B9]">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Compliance Audit Logs
          </h1>
          <p className="mt-1 text-sm text-muted">
            Immutable record of every PR, PO, receipt, AP invoice, and payment action.
          </p>
        </div>
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {ENTITY_FILTERS.map((f) => {
            const active = entityFilter === f.value;
            return (
              <button
                key={f.value}
                type="button"
                onClick={() => setEntityFilter(f.value)}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap border transition-colors",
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

        <div className="relative w-full md:w-72 shrink-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search actor, action, doc no..."
            className="w-full rounded-lg border border-border bg-surface pl-9 pr-3 py-2 text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
          />
        </div>
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        rowKey={(row) => row.id}
        emptyMessage="No audit log entries match your search."
      />
    </div>
  );
}
