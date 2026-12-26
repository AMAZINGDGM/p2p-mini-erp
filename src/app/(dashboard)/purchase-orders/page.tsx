"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { useErpStore, type PoRecord } from "@/components/layout/ErpStoreContext";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function PurchaseOrdersPage() {
  const { purchaseOrders, getSupplierById, getDepartmentById } = useErpStore();

  const columns: DataTableColumn<PoRecord>[] = [
    {
      key: "po_number",
      header: "PO Number",
      render: (row) => (
        <Link
          href={`/purchase-orders/${row.id}`}
          className="inline-flex items-center gap-1 font-mono text-xs font-medium text-primary hover:text-primary-hover tabular-nums"
        >
          <span>{row.po_number}</span>
          <ArrowUpRight className="h-3 w-3 opacity-70" />
        </Link>
      ),
    },
    {
      key: "req_number",
      header: "Linked PR",
      render: (row) => (
        <span className="erp-doc-id text-muted">{row.req_number ?? "—"}</span>
      ),
    },
    {
      key: "supplier",
      header: "Vendor",
      render: (row) => {
        const sup = getSupplierById(row.supplier_id);
        return (
          <div>
            <div className="font-medium text-ink text-sm">{sup?.name ?? "—"}</div>
            <div className="font-mono text-[10px] text-muted">{sup?.code}</div>
          </div>
        );
      },
    },
    {
      key: "department",
      header: "Dept",
      render: (row) => {
        const dept = getDepartmentById(row.department_id);
        return (
          <span className="rounded bg-subtle px-1.5 py-0.5 font-mono text-[10px] font-semibold text-ink">
            {dept?.code ?? "—"}
          </span>
        );
      },
    },
    {
      key: "total_amount",
      header: "Final Amount",
      align: "right",
      render: (row) => (
        <span className="erp-amount text-sm font-medium text-ink whitespace-nowrap">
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
      header: "Issued Date",
      align: "right",
      render: (row) => (
        <span className="text-xs text-muted tabular-nums whitespace-nowrap">
          {formatDate(row.created_at)}
        </span>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink">
          Purchase Orders
        </h1>
        <p className="mt-1 text-sm text-muted">
          Issued vendor commitments (<span className="erp-doc-id">PO-YYYY-XXXX</span>) ready for receiving and invoicing.
        </p>
      </div>

      <DataTable
        columns={columns}
        data={purchaseOrders}
        rowKey={(row) => row.id}
        emptyMessage="No purchase orders issued yet. Convert an approved PR to create a PO."
      />
    </div>
  );
}
