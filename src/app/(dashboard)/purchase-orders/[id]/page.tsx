"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, PackageCheck, X } from "lucide-react";
import { useAuth } from "@/components/layout/AuthContext";
import { useErpStore } from "@/components/layout/ErpStoreContext";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/Toast";
import { formatCurrency, formatDate } from "@/lib/utils";

export default function PurchaseOrderDetailPage() {
  const params = useParams<{ id: string }>();
  const { session } = useAuth();
  const {
    purchaseOrders,
    receipts,
    getDepartmentById,
    getSupplierById,
    recordReceipt,
  } = useErpStore();
  const { showToast } = useToast();

  const [modalOpen, setModalOpen] = useState(false);
  const [deliveryNoteRef, setDeliveryNoteRef] = useState("");
  const [conditionNotes, setConditionNotes] = useState("");

  const po = useMemo(
    () => purchaseOrders.find((p) => p.id === params?.id),
    [purchaseOrders, params?.id]
  );

  const poReceipts = useMemo(
    () => (po ? receipts.filter((r) => r.purchase_order_id === po.id) : []),
    [receipts, po]
  );

  if (!po) {
    return (
      <div className="mx-auto max-w-lg mt-12 rounded-2xl border border-border bg-surface p-8 text-center shadow-card">
        <h2 className="text-lg font-semibold text-ink">Purchase Order not found</h2>
        <div className="mt-6">
          <Link href="/purchase-orders">
            <Button variant="outline" size="sm">
              Back to Purchase Orders
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const role = session?.role ?? "manager";
  const canReceive = (role === "manager" || role === "finance") && po.status === "issued";
  const supplier = getSupplierById(po.supplier_id);
  const dept = getDepartmentById(po.department_id);

  const handleConfirmReceipt = (e: React.FormEvent) => {
    e.preventDefault();
    const actorName = session?.fullName ?? "Bima Santoso";
    const rcv = recordReceipt({
      poId: po.id,
      deliveryNoteRef,
      conditionNotes,
      actorName,
    });
    if (rcv) {
      showToast({
        title: `${rcv.rcv_number} recorded`,
        description: `${po.po_number} marked as received and ready for AP invoicing.`,
        tone: "success",
      });
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div>
          <Link
            href="/purchase-orders"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Purchase Orders</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl font-mono font-semibold tracking-tight text-ink tabular-nums">
              {po.po_number}
            </h1>
            <StatusBadge status={po.status} />
          </div>
          <p className="mt-1 text-xs text-muted">
            Linked PR: <span className="erp-doc-id">{po.req_number ?? "—"}</span> · Issued by{" "}
            {po.issued_by} on {formatDate(po.created_at)}
          </p>
        </div>

        {canReceive && (
          <Button variant="amber" size="md" onClick={() => setModalOpen(true)}>
            <PackageCheck className="h-4 w-4" />
            <span>Receipt Entry (Mark as Received)</span>
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Order Summary</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Vendor</span>
              <span className="font-medium text-ink">{supplier?.name ?? "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Department</span>
              <span className="font-medium text-ink">{dept?.name ?? "—"}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-border/70">
              <span className="font-medium text-ink">Final Amount</span>
              <span className="erp-amount text-base font-semibold text-primary">
                {formatCurrency(po.total_amount)}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Goods Receipt History (GRN)</CardTitle>
          </CardHeader>
          <CardContent>
            {poReceipts.length === 0 ? (
              <p className="text-xs text-muted">No goods receipt recorded for this PO yet.</p>
            ) : (
              <div className="space-y-3">
                {poReceipts.map((r) => (
                  <div
                    key={r.id}
                    className="rounded-lg border border-border bg-canvas p-3 text-xs space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold text-primary tabular-nums">
                        {r.rcv_number}
                      </span>
                      <span className="text-muted tabular-nums">
                        {formatDate(r.received_date)}
                      </span>
                    </div>
                    <p className="text-ink/80">{r.condition_notes}</p>
                    {r.delivery_note_ref && (
                      <p className="text-muted font-mono">Ref: {r.delivery_note_ref}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#172221]/50 backdrop-blur-[2px]"
            onClick={() => setModalOpen(false)}
          />
          <form
            onSubmit={handleConfirmReceipt}
            className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-elevated animate-slide-up space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-ink">
                Receipt Entry — {po.po_number}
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
                Delivery Note / Surat Jalan Ref
              </label>
              <input
                type="text"
                value={deliveryNoteRef}
                onChange={(e) => setDeliveryNoteRef(e.target.value)}
                placeholder="e.g., SJ-2026-091"
                className="w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm font-mono text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
                Condition Notes
              </label>
              <textarea
                rows={2}
                value={conditionNotes}
                onChange={(e) => setConditionNotes(e.target.value)}
                placeholder="All items inspected and complete."
                className="w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30 resize-none"
              />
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
                Confirm Receipt
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
