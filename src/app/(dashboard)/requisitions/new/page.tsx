"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Plus,
  Send,
  Save,
  Trash2,
} from "lucide-react";
import { useAuth } from "@/components/layout/AuthContext";
import { useErpStore } from "@/components/layout/ErpStoreContext";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { useToast } from "@/components/ui/Toast";
import { cn, formatCurrency } from "@/lib/utils";

interface DraftLine {
  id: string;
  description: string;
  unit_of_measure: string;
  quantity: string;
  unit_price: string;
}

const makeLine = (): DraftLine => ({
  id: `dl-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  description: "",
  unit_of_measure: "PCS",
  quantity: "1",
  unit_price: "",
});

export default function NewRequisitionPage() {
  const router = useRouter();
  const { session } = useAuth();
  const { departments, suppliers, createRequisition } = useErpStore();
  const { showToast } = useToast();

  const [title, setTitle] = useState("");
  const [departmentId, setDepartmentId] = useState(departments[0]?.id ?? "");
  const [supplierId, setSupplierId] = useState(suppliers[0]?.id ?? "");
  const [neededByDate, setNeededByDate] = useState("2027-01-30");
  const [notes, setNotes] = useState("");
  const [lines, setLines] = useState<DraftLine[]>([makeLine()]);

  const selectedDept = useMemo(
    () => departments.find((d) => d.id === departmentId),
    [departments, departmentId]
  );

  const grandTotal = useMemo(
    () =>
      lines.reduce((sum, line) => {
        const qty = Number.parseFloat(line.quantity) || 0;
        const price = Number.parseFloat(line.unit_price) || 0;
        return sum + qty * price;
      }, 0),
    [lines]
  );

  const allocatedBudget = selectedDept?.allocated_budget ?? 0;
  const usedBudget = selectedDept?.used_budget ?? 0;
  const remainingBudget = Math.max(allocatedBudget - usedBudget, 0);
  const projectedUsed = usedBudget + grandTotal;
  const isOverBudget = grandTotal > remainingBudget;

  const usedPercent =
    allocatedBudget > 0 ? Math.min((usedBudget / allocatedBudget) * 100, 100) : 0;
  const projectedPercent =
    allocatedBudget > 0 ? Math.min((projectedUsed / allocatedBudget) * 100, 100) : 0;

  const updateLine = (id: string, field: keyof DraftLine, value: string) => {
    setLines((prev) =>
      prev.map((l) => (l.id === id ? { ...l, [field]: value } : l))
    );
  };

  const addLine = () => setLines((prev) => [...prev, makeLine()]);

  const removeLine = (id: string) => {
    setLines((prev) => (prev.length > 1 ? prev.filter((l) => l.id !== id) : prev));
  };

  const handleSave = (targetStatus: "draft" | "pending_approval") => {
    if (!title.trim()) {
      showToast({
        title: "Title required",
        description: "Please provide a clear title for this requisition.",
        tone: "error",
      });
      return;
    }

    const validLines = lines.filter(
      (l) => l.description.trim() && (Number.parseFloat(l.quantity) || 0) > 0
    );

    if (validLines.length === 0) {
      showToast({
        title: "Add at least one line item",
        description: "Enter an item description and valid quantity.",
        tone: "error",
      });
      return;
    }

    const actorName = session?.fullName ?? "Alya Kusuma";
    const created = createRequisition(
      {
        title,
        department_id: departmentId,
        supplier_id: supplierId || null,
        requester_name: actorName,
        requester_email: session?.email ?? "staff.ops@aurap2p.co.id",
        needed_by_date: neededByDate,
        notes,
        status: targetStatus,
        lines: validLines.map((l) => ({
          description: l.description,
          unit_of_measure: l.unit_of_measure,
          quantity: Number.parseFloat(l.quantity) || 0,
          unit_price: Number.parseFloat(l.unit_price) || 0,
        })),
      },
      actorName
    );

    showToast({
      title:
        targetStatus === "draft"
          ? `${created.req_number} saved as draft`
          : `${created.req_number} submitted for approval`,
      description: `Total estimated amount: ${formatCurrency(created.total_amount)}`,
      tone: "success",
    });

    router.push(`/requisitions/${created.id}`);
  };

  return (
    <div className="space-y-6 max-w-6xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <Link
            href="/requisitions"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted hover:text-ink transition-colors mb-2"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Requisitions</span>
          </Link>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            New Purchase Requisition
          </h1>
          <p className="mt-1 text-sm text-muted">
            Build line items with real-time department budget verification.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="outline"
            size="md"
            onClick={() => handleSave("draft")}
          >
            <Save className="h-4 w-4" />
            <span>Save as Draft</span>
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={() => handleSave("pending_approval")}
          >
            <Send className="h-4 w-4" />
            <span>Submit for Approval</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Form & Line Items */}
        <div className="lg:col-span-8 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Requisition Header</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1.5">
                  Requisition Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Q1 Glass Bottle Packaging Restock"
                  className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1.5">
                  Department
                </label>
                <select
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                >
                  {departments.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.code} — {d.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1.5">
                  Preferred Supplier
                </label>
                <select
                  value={supplierId}
                  onChange={(e) => setSupplierId(e.target.value)}
                  className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                >
                  {suppliers.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.code} — {s.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1.5">
                  Needed By Date
                </label>
                <input
                  type="date"
                  value={neededByDate}
                  onChange={(e) => setNeededByDate(e.target.value)}
                  className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2.5 text-sm font-mono text-ink focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1.5">
                  Business Justification / Notes
                </label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Optional context for approver..."
                  className="w-full rounded-lg border border-border bg-canvas px-3.5 py-2 text-sm text-ink placeholder:text-muted/60 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary resize-none"
                />
              </div>
            </CardContent>
          </Card>

          {/* Dynamic Multi-Line Item Builder */}
          <Card>
            <CardHeader>
              <CardTitle>Line Items</CardTitle>
              <Button variant="secondary" size="sm" onClick={addLine}>
                <Plus className="h-3.5 w-3.5" />
                <span>Add Row</span>
              </Button>
            </CardHeader>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-[640px]">
                <thead>
                  <tr className="border-b border-border bg-subtle/40 text-[11px] font-semibold uppercase tracking-wider text-muted">
                    <th className="px-4 py-2.5 text-left w-10">#</th>
                    <th className="px-3 py-2.5 text-left">Item Description</th>
                    <th className="px-3 py-2.5 text-left w-20">UoM</th>
                    <th className="px-3 py-2.5 text-right w-24">Qty</th>
                    <th className="px-3 py-2.5 text-right w-36">Unit Price (IDR)</th>
                    <th className="px-3 py-2.5 text-right w-36">Subtotal</th>
                    <th className="px-3 py-2.5 w-10" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/70">
                  {lines.map((line, idx) => {
                    const qty = Number.parseFloat(line.quantity) || 0;
                    const price = Number.parseFloat(line.unit_price) || 0;
                    const subtotal = qty * price;

                    return (
                      <tr key={line.id}>
                        <td className="px-4 py-2.5 font-mono text-xs text-muted tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            type="text"
                            value={line.description}
                            onChange={(e) =>
                              updateLine(line.id, "description", e.target.value)
                            }
                            placeholder="Describe item or service..."
                            className="w-full rounded-md border border-border bg-canvas px-2.5 py-1.5 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            type="text"
                            value={line.unit_of_measure}
                            onChange={(e) =>
                              updateLine(
                                line.id,
                                "unit_of_measure",
                                e.target.value.toUpperCase()
                              )
                            }
                            className="w-full rounded-md border border-border bg-canvas px-2 py-1.5 text-xs font-mono text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            type="number"
                            min="1"
                            step="1"
                            value={line.quantity}
                            onChange={(e) =>
                              updateLine(line.id, "quantity", e.target.value)
                            }
                            className="w-full rounded-md border border-border bg-canvas px-2.5 py-1.5 text-right text-sm font-mono tabular-nums text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                          />
                        </td>
                        <td className="px-3 py-2.5">
                          <input
                            type="number"
                            min="0"
                            step="1000"
                            value={line.unit_price}
                            onChange={(e) =>
                              updateLine(line.id, "unit_price", e.target.value)
                            }
                            placeholder="0"
                            className="w-full rounded-md border border-border bg-canvas px-2.5 py-1.5 text-right text-sm font-mono tabular-nums text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
                          />
                        </td>
                        <td className="px-3 py-2.5 text-right font-mono text-sm tabular-nums font-medium text-ink whitespace-nowrap">
                          {formatCurrency(subtotal)}
                        </td>
                        <td className="px-3 py-2.5 text-center">
                          <button
                            type="button"
                            onClick={() => removeLine(line.id)}
                            disabled={lines.length === 1}
                            className="rounded-md p-1.5 text-muted hover:text-status-rejected hover:bg-status-rejected/10 disabled:opacity-30 transition-colors"
                            aria-label="Remove line item"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="border-t border-border bg-subtle/30 px-5 py-4 flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                Grand Total (IDR)
              </span>
              <span className="font-mono text-lg font-semibold tabular-nums text-ink">
                {formatCurrency(grandTotal)}
              </span>
            </div>
          </Card>
        </div>

        {/* Right: Real-Time Budget Checking Card */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="sticky top-24">
            <CardHeader>
              <CardTitle>Real-Time Budget Check</CardTitle>
              <span className="rounded bg-subtle px-2 py-0.5 font-mono text-[10px] font-semibold text-ink">
                {selectedDept?.code ?? "—"}
              </span>
            </CardHeader>
            <CardContent className="space-y-4">
              {isOverBudget ? (
                <div className="flex items-start gap-2.5 rounded-xl border border-status-rejected/30 bg-status-rejected/10 p-3 text-status-rejected">
                  <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                  <div className="text-xs leading-relaxed">
                    <span className="font-semibold block">Overbudget Warning</span>
                    This requisition exceeds remaining department budget by{" "}
                    <span className="font-mono font-semibold tabular-nums">
                      {formatCurrency(grandTotal - remainingBudget)}
                    </span>
                    .
                  </div>
                </div>
              ) : (
                <div className="flex items-start gap-2.5 rounded-xl border border-status-approved/25 bg-status-approved/10 p-3 text-status-approved">
                  <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                  <div className="text-xs leading-relaxed">
                    <span className="font-semibold block">Within Budget</span>
                    Sufficient allocation available for this requisition.
                  </div>
                </div>
              )}

              <div className="space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-muted text-xs">Allocated Budget</span>
                  <span className="erp-amount text-xs font-semibold text-ink">
                    {formatCurrency(allocatedBudget)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted text-xs">Used Budget</span>
                  <span className="erp-amount text-xs text-muted">
                    {formatCurrency(usedBudget)}
                  </span>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border/70">
                  <span className="text-ink font-medium text-xs">Remaining Budget</span>
                  <span className="erp-amount text-sm font-semibold text-primary">
                    {formatCurrency(remainingBudget)}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted text-xs">This Requisition</span>
                  <span
                    className={cn(
                      "erp-amount text-xs font-semibold",
                      isOverBudget ? "text-status-rejected" : "text-amberwood"
                    )}
                  >
                    {formatCurrency(grandTotal)}
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="pt-2">
                <div className="flex items-center justify-between text-[11px] text-muted mb-1.5">
                  <span>Budget Utilization</span>
                  <span className="font-mono tabular-nums">
                    {projectedPercent.toFixed(1)}%
                  </span>
                </div>
                <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-subtle">
                  {/* Projected bar */}
                  <div
                    className={cn(
                      "absolute inset-y-0 left-0 rounded-full transition-all duration-300",
                      isOverBudget ? "bg-status-rejected" : "bg-amberwood/70"
                    )}
                    style={{ width: `${projectedPercent}%` }}
                  />
                  {/* Already used bar */}
                  <div
                    className="absolute inset-y-0 left-0 rounded-full bg-primary transition-all duration-300"
                    style={{ width: `${usedPercent}%` }}
                  />
                </div>
                <div className="mt-2 flex items-center gap-3 text-[10px] text-muted">
                  <span className="inline-flex items-center gap-1">
                    <span className="h-2 w-2 rounded-full bg-primary" />
                    Used
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span
                      className={cn(
                        "h-2 w-2 rounded-full",
                        isOverBudget ? "bg-status-rejected" : "bg-amberwood/70"
                      )}
                    />
                    Projected
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
