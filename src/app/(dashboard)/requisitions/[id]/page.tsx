"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Send,
  ShoppingCart,
  X,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/components/layout/AuthContext";
import { useErpStore } from "@/components/layout/ErpStoreContext";
import { P2PLifecycleStepper } from "@/components/modules/P2PLifecycleStepper";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/Toast";
import { cn, formatCurrency, formatDate } from "@/lib/utils";

export default function RequisitionDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { session } = useAuth();
  const {
    requisitions,
    suppliers,
    auditLogs,
    getDepartmentById,
    getSupplierById,
    updateRequisitionStatus,
    convertPrToPo,
  } = useErpStore();
  const { showToast } = useToast();

  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");
  const [poModalOpen, setPoModalOpen] = useState(false);
  const [selectedSupplierId, setSelectedSupplierId] = useState("");

  const requisition = useMemo(
    () => requisitions.find((r) => r.id === params?.id),
    [requisitions, params?.id]
  );

  const relatedLogs = useMemo(
    () =>
      requisition
        ? auditLogs.filter(
            (log) => log.entity_id === requisition.id || log.doc_number === requisition.req_number
          )
        : [],
    [auditLogs, requisition]
  );

  if (!requisition) {
    return (
      <div className="mx-auto max-w-lg mt-12 rounded-2xl border border-border bg-surface p-8 text-center shadow-card">
        <h2 className="text-lg font-semibold text-ink">Requisition not found</h2>
        <p className="mt-2 text-sm text-muted">
          The requested document could not be located in the current workspace.
        </p>
        <div className="mt-6">
          <Link href="/requisitions">
            <Button variant="outline" size="sm">
              Back to Requisitions
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  const role = session?.role ?? "manager";
  const actorName = session?.fullName ?? "Bima Santoso";
  const dept = getDepartmentById(requisition.department_id);
  const supplier = getSupplierById(requisition.supplier_id);

  const allocated = dept?.allocated_budget ?? 0;
  const used = dept?.used_budget ?? 0;
  const remaining = Math.max(allocated - used, 0);
  const isOverBudget = requisition.total_amount > remaining;

  const handleSubmitDraft = () => {
    updateRequisitionStatus({
      id: requisition.id,
      status: "pending_approval",
      actorName,
      action: "SUBMIT_PR",
      notes: `Submitted draft ${requisition.req_number} for manager approval.`,
    });
    showToast({
      title: `${requisition.req_number} submitted`,
      description: "Now awaiting manager approval.",
      tone: "success",
    });
  };

  const handleApprove = () => {
    updateRequisitionStatus({
      id: requisition.id,
      status: "approved",
      actorName,
      action: "APPROVE_PR",
      notes: `Approved ${requisition.req_number} for PO conversion.`,
    });
    showToast({
      title: `${requisition.req_number} approved`,
      description: "Audit log recorded. Ready for PO issuance.",
      tone: "success",
    });
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = rejectionReason.trim();
    if (!trimmed) {
      showToast({
        title: "Rejection reason required",
        description: "Please enter a brief justification before rejecting.",
        tone: "error",
      });
      return;
    }

    updateRequisitionStatus({
      id: requisition.id,
      status: "rejected",
      actorName,
      action: "REJECT_PR",
      notes: trimmed,
      rejectionReason: trimmed,
    });
    setRejectModalOpen(false);
    setRejectionReason("");
    showToast({
      title: `${requisition.req_number} rejected`,
      description: "Rejection reason saved to the audit trail.",
      tone: "error",
    });
  };

  const activeSuppliers = suppliers.filter((s) => s.is_active);

  const openPoModal = () => {
    setSelectedSupplierId(
      requisition.supplier_id && activeSuppliers.some((s) => s.id === requisition.supplier_id)
        ? requisition.supplier_id
        : (activeSuppliers[0]?.id ?? "")
    );
    setPoModalOpen(true);
  };

  const handleConfirmPoConversion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSupplierId) return;
    const po = convertPrToPo({
      prId: requisition.id,
      supplierId: selectedSupplierId,
      actorName,
    });
    setPoModalOpen(false);
    if (po) {
      showToast({
        title: `Converted to ${po.po_number}`,
        description: `${requisition.req_number} is now marked as converted_to_po.`,
        tone: "success",
      });
      router.push(`/purchase-orders/${po.id}`);
    }
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header & Role Actions */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <Link
            href="/requisitions"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink transition-colors mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Requisitions</span>
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl sm:text-2xl font-semibold tracking-tight text-ink">
              {requisition.title}
            </h1>
            <StatusBadge status={requisition.status} />
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted">
            <span className="font-mono font-semibold text-primary tabular-nums">
              {requisition.req_number}
            </span>
            <span>Requester: {requisition.requester_name}</span>
            <span>Created: {formatDate(requisition.created_at)}</span>
            {requisition.needed_by_date && (
              <span>Needed by: {formatDate(requisition.needed_by_date)}</span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2.5 shrink-0">
          {role === "staff" && requisition.status === "draft" && (
            <Button variant="primary" size="md" onClick={handleSubmitDraft}>
              <Send className="h-4 w-4" />
              <span>Submit for Approval</span>
            </Button>
          )}

          {role === "manager" && requisition.status === "pending_approval" && (
            <>
              <Button
                variant="danger"
                size="md"
                onClick={() => setRejectModalOpen(true)}
              >
                <XCircle className="h-4 w-4" />
                <span>Reject</span>
              </Button>
              <Button variant="primary" size="md" onClick={handleApprove}>
                <CheckCircle2 className="h-4 w-4" />
                <span>Approve</span>
              </Button>
            </>
          )}

          {(role === "manager" || role === "finance") &&
            requisition.status === "approved" && (
              <Button variant="amber" size="md" onClick={openPoModal}>
                <ShoppingCart className="h-4 w-4" />
                <span>Convert to Purchase Order</span>
              </Button>
            )}
        </div>
      </div>

      {/* Epicor-Style P2P Lifecycle Stepper */}
      <P2PLifecycleStepper status={requisition.status} />

      {/* Rejection Notice Banner */}
      {requisition.status === "rejected" && requisition.rejection_reason && (
        <div className="flex items-start gap-3 rounded-xl border border-status-rejected/30 bg-status-rejected/10 p-4 text-status-rejected">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <div className="text-sm">
            <span className="font-semibold block">Requisition Rejected</span>
            <p className="mt-0.5 text-xs text-ink/80">
              {requisition.rejection_reason}
            </p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Main Line Items Breakdown */}
        <div className="lg:col-span-8 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Line Item Breakdown</CardTitle>
              <span className="text-xs text-muted">
                Supplier: <span className="text-ink font-medium">{supplier?.name ?? "—"}</span>
              </span>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-[540px]">
                <thead>
                  <tr className="border-b border-border bg-subtle/40 text-[11px] font-semibold uppercase tracking-wider text-muted">
                    <th className="px-4 py-3 text-left w-10">#</th>
                    <th className="px-4 py-3 text-left">Description</th>
                    <th className="px-4 py-3 text-center">UoM</th>
                    <th className="px-4 py-3 text-right">Qty</th>
                    <th className="px-4 py-3 text-right">Unit Price</th>
                    <th className="px-4 py-3 text-right">Subtotal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {requisition.lines.map((line) => (
                    <tr key={line.id}>
                      <td className="px-4 py-3 font-mono text-xs text-muted tabular-nums">
                        {line.line_number}
                      </td>
                      <td className="px-4 py-3 text-sm font-medium text-ink">
                        {line.description}
                      </td>
                      <td className="px-4 py-3 text-center font-mono text-xs text-muted">
                        {line.unit_of_measure}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-ink">
                        {line.quantity}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-xs tabular-nums text-muted">
                        {formatCurrency(line.unit_price)}
                      </td>
                      <td className="px-4 py-3 text-right font-mono text-sm tabular-nums font-medium text-ink">
                        {formatCurrency(line.subtotal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="border-t border-border bg-subtle/30 px-5 py-4 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Total Estimated Amount
              </span>
              <span className="font-mono text-lg font-semibold tabular-nums text-ink">
                {formatCurrency(requisition.total_amount)}
              </span>
            </div>
          </Card>

          {requisition.notes && (
            <Card>
              <CardHeader>
                <CardTitle>Justification & Notes</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted leading-relaxed">
                  {requisition.notes}
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Right Sidebar: Budget Summary & Audit Trail Snippet */}
        <div className="lg:col-span-4 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Budget Status Summary</CardTitle>
              <span className="rounded bg-subtle px-2 py-0.5 font-mono text-[10px] font-semibold text-ink">
                {dept?.code ?? "—"}
              </span>
            </CardHeader>
            <CardContent className="space-y-3 text-xs">
              <div className="flex justify-between">
                <span className="text-muted">Department</span>
                <span className="font-medium text-ink">{dept?.name ?? "—"}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Allocated</span>
                <span className="erp-amount font-medium text-ink">
                  {formatCurrency(allocated)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Remaining</span>
                <span className="erp-amount font-semibold text-primary">
                  {formatCurrency(remaining)}
                </span>
              </div>
              <div className="pt-2 border-t border-border/70 flex items-center justify-between">
                <span className="text-muted">Compliance</span>
                <span
                  className={cn(
                    "font-semibold",
                    isOverBudget ? "text-status-rejected" : "text-status-approved"
                  )}
                >
                  {isOverBudget ? "Overbudget" : "Within Budget"}
                </span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Audit Trail</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {relatedLogs.length === 0 ? (
                <p className="text-xs text-muted">No audit events recorded yet.</p>
              ) : (
                relatedLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-start gap-2.5 border-l-2 border-border pl-3 pb-1"
                  >
                    <Clock className="h-3.5 w-3.5 text-muted shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-mono text-[10px] font-semibold text-primary">
                          {log.action}
                        </span>
                        <span className="text-[11px] text-muted">
                          by {log.actor_id ?? "System"}
                        </span>
                      </div>
                      {typeof log.metadata?.notes === "string" && (
                        <p className="mt-0.5 text-xs text-ink/80 leading-snug">
                          {log.metadata.notes}
                        </p>
                      )}
                      <span className="mt-0.5 block text-[10px] text-muted tabular-nums">
                        {formatDate(log.created_at, {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Reject Modal requiring mandatory rejection_reason */}
      {rejectModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#172221]/50 backdrop-blur-[2px] animate-fade-in"
            onClick={() => setRejectModalOpen(false)}
            aria-hidden="true"
          />
          <form
            onSubmit={handleConfirmReject}
            className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-elevated animate-slide-up"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-ink">
                Reject {requisition.req_number}
              </h3>
              <button
                type="button"
                onClick={() => setRejectModalOpen(false)}
                className="text-muted hover:text-ink"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-muted mb-3">
              A rejection reason is mandatory and will be recorded in the compliance audit trail.
            </p>
            <textarea
              rows={3}
              required
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Explain why this requisition is being rejected..."
              className="w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-status-rejected/30 focus:border-status-rejected resize-none"
            />
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setRejectModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="danger" size="sm">
                Confirm Rejection
              </Button>
            </div>
          </form>
        </div>
      )}
      {/* Convert PR to PO Modal */}
      {poModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#172221]/50 backdrop-blur-[2px] animate-fade-in"
            onClick={() => setPoModalOpen(false)}
            aria-hidden="true"
          />
          <form
            onSubmit={handleConfirmPoConversion}
            className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-elevated animate-slide-up space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-ink">
                Convert {requisition.req_number} to PO
              </h3>
              <button
                type="button"
                onClick={() => setPoModalOpen(false)}
                className="text-muted hover:text-ink"
                aria-label="Close modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-muted">
              Select an active supplier to issue a unique{" "}
              <span className="erp-doc-id">PO-YYYY-XXXX</span> for{" "}
              <span className="erp-amount font-semibold text-ink">
                {formatCurrency(requisition.total_amount)}
              </span>
              .
            </p>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
                Active Supplier
              </label>
              <select
                required
                value={selectedSupplierId}
                onChange={(e) => setSelectedSupplierId(e.target.value)}
                className="w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
              >
                {activeSuppliers.map((sup) => (
                  <option key={sup.id} value={sup.id}>
                    {sup.code} — {sup.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center justify-end gap-2.5 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPoModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Generate Purchase Order
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
