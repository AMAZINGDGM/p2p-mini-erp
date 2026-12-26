"use client";

import React, { useMemo, useState } from "react";
import { CheckCircle2, Plus, X } from "lucide-react";
import { useAuth } from "@/components/layout/AuthContext";
import { useErpStore, type ApInvoiceRecord } from "@/components/layout/ErpStoreContext";
import { Button } from "@/components/ui/Button";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/Toast";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function ApInvoicesPage() {
  const { session } = useAuth();
  const {
    apInvoices,
    purchaseOrders,
    getSupplierById,
    createApInvoice,
    confirmPayment,
  } = useErpStore();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [selectedPoId, setSelectedPoId] = useState("");
  const [supplierInvoiceRef, setSupplierInvoiceRef] = useState("");
  const [amount, setAmount] = useState("");
  const [dueDate, setDueDate] = useState("2027-01-31");
  const [notes, setNotes] = useState("");

  const receivedPos = useMemo(
    () => purchaseOrders.filter((p) => p.status === "received"),
    [purchaseOrders]
  );

  const actorName = session?.fullName ?? "Clara Wijaya";

  const openModal = () => {
    const first = receivedPos[0];
    setSelectedPoId(first?.id ?? "");
    setAmount(first ? String(first.total_amount) : "");
    setSupplierInvoiceRef("");
    setNotes("");
    setModalOpen(true);
  };

  const handlePoChange = (poId: string) => {
    setSelectedPoId(poId);
    const po = receivedPos.find((p) => p.id === poId);
    if (po) setAmount(String(po.total_amount));
  };

  const handleCreateInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPoId || !supplierInvoiceRef.trim()) return;
    const numeric = Number.parseFloat(amount);
    if (!Number.isFinite(numeric) || numeric <= 0) return;

    const inv = createApInvoice({
      poId: selectedPoId,
      supplierInvoiceRef,
      amount: numeric,
      dueDate,
      notes,
      actorName,
    });

    if (inv) {
      showToast({
        title: `${inv.inv_number} recorded`,
        description: `Linked PO updated to invoiced.`,
        tone: "success",
      });
    }
    setModalOpen(false);
  };

  const handleConfirmPayment = (inv: ApInvoiceRecord) => {
    confirmPayment({ invoiceId: inv.id, actorName });
    showToast({
      title: `Payment confirmed for ${inv.inv_number}`,
      description: `Department budget automatically deducted by ${formatCurrency(inv.amount)}.`,
      tone: "success",
    });
  };

  const columns: DataTableColumn<ApInvoiceRecord>[] = [
    {
      key: "inv_number",
      header: "Invoice No.",
      render: (row) => (
        <span className="erp-doc-id font-medium text-primary">{row.inv_number}</span>
      ),
    },
    {
      key: "po_number",
      header: "PO Number",
      render: (row) => <span className="erp-doc-id text-muted">{row.po_number}</span>,
    },
    {
      key: "supplier",
      header: "Vendor",
      render: (row) => {
        const sup = getSupplierById(row.supplier_id);
        return <span className="font-medium text-ink">{sup?.name ?? "—"}</span>;
      },
    },
    {
      key: "supplier_invoice_ref",
      header: "Vendor Ref",
      render: (row) => <span className="erp-doc-id">{row.supplier_invoice_ref}</span>,
    },
    {
      key: "amount",
      header: "Billed Amount",
      align: "right",
      render: (row) => (
        <span className="erp-amount font-semibold text-ink">
          {formatCurrency(row.amount)}
        </span>
      ),
    },
    {
      key: "due_date",
      header: "Due Date",
      align: "right",
      render: (row) => (
        <span className="text-xs text-muted tabular-nums">{formatDate(row.due_date)}</span>
      ),
    },
    {
      key: "status",
      header: "Status",
      align: "center",
      render: (row) => <StatusBadge status={row.is_paid ? "paid" : "unpaid"} />,
    },
    {
      key: "action",
      header: "Action",
      align: "right",
      render: (row) =>
        row.is_paid ? (
          <span className="text-xs text-status-approved font-medium">Settled</span>
        ) : (
          <Button
            variant="primary"
            size="sm"
            onClick={() => handleConfirmPayment(row)}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Confirm Payment Entry</span>
          </Button>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            AP Invoices & Payments
          </h1>
          <p className="mt-1 text-sm text-muted">
            Record 3-way matched invoices (<span className="erp-doc-id">INV-YYYY-XXXX</span>) and confirm payment with automatic budget deduction.
          </p>
        </div>

        <Button
          variant="primary"
          size="md"
          onClick={openModal}
          disabled={receivedPos.length === 0}
        >
          <Plus className="h-4 w-4" />
          <span>New AP Invoice</span>
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={apInvoices}
        rowKey={(row) => row.id}
        emptyMessage={
          receivedPos.length > 0
            ? "No AP invoices recorded yet. Click 'New AP Invoice' to bill a received PO."
            : "No received POs available for invoicing yet."
        }
      />

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#172221]/50 backdrop-blur-[2px]"
            onClick={() => setModalOpen(false)}
          />
          <form
            onSubmit={handleCreateInvoice}
            className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-elevated animate-slide-up space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-ink">
                Record AP Invoice Entry
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
                Received Purchase Order
              </label>
              <select
                value={selectedPoId}
                onChange={(e) => handlePoChange(e.target.value)}
                className="w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                {receivedPos.map((po) => (
                  <option key={po.id} value={po.id}>
                    {po.po_number} — {formatCurrency(po.total_amount)}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
                Supplier Invoice Number
              </label>
              <input
                type="text"
                required
                value={supplierInvoiceRef}
                onChange={(e) => setSupplierInvoiceRef(e.target.value)}
                placeholder="e.g., INV-VND-2026-088"
                className="w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm font-mono text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
                  Billed Amount (IDR)
                </label>
                <input
                  type="number"
                  required
                  min="1"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm font-mono tabular-nums text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
                  Due Date
                </label>
                <input
                  type="date"
                  required
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm font-mono text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Save Invoice
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
