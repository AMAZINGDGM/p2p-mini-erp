"use client";

import React, { useState } from "react";
import { Building2, Pencil, Plus, Truck, X } from "lucide-react";
import { useAuth } from "@/components/layout/AuthContext";
import { useErpStore, type SupplierRecord } from "@/components/layout/ErpStoreContext";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { DataTable, type DataTableColumn } from "@/components/ui/DataTable";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useToast } from "@/components/ui/Toast";
import type { Department } from "@/types/database";
import { cn, formatCurrency } from "@/lib/utils";

type TabKey = "suppliers" | "departments";

export default function MasterDataPage() {
  const { session } = useAuth();
  const {
    suppliers,
    departments,
    addSupplier,
    updateSupplier,
    toggleSupplierActive,
    updateDepartmentBudget,
  } = useErpStore();
  const { showToast } = useToast();

  const [activeTab, setActiveTab] = useState<TabKey>("suppliers");
  const isFinance = (session?.role ?? "manager") === "finance";
  const actorName = session?.fullName ?? "Clara Wijaya";

  // Supplier modal state
  const [supModalOpen, setSupModalOpen] = useState(false);
  const [editingSup, setEditingSup] = useState<SupplierRecord | null>(null);
  const [supName, setSupName] = useState("");
  const [supEmail, setSupEmail] = useState("");
  const [supCategory, setSupCategory] = useState("");

  // Budget modal state
  const [editingDept, setEditingDept] = useState<Department | null>(null);
  const [budgetValue, setBudgetValue] = useState("");

  const openAddSupplier = () => {
    setEditingSup(null);
    setSupName("");
    setSupEmail("");
    setSupCategory("General");
    setSupModalOpen(true);
  };

  const openEditSupplier = (sup: SupplierRecord) => {
    setEditingSup(sup);
    setSupName(sup.name);
    setSupEmail(sup.email ?? "");
    setSupCategory(sup.category ?? "General");
    setSupModalOpen(true);
  };

  const handleSaveSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!supName.trim()) return;

    if (editingSup) {
      updateSupplier({
        id: editingSup.id,
        name: supName,
        email: supEmail,
        category: supCategory,
        actorName,
      });
      showToast({
        title: "Supplier updated",
        description: `${supName.trim()} saved to Vendor Master.`,
        tone: "success",
      });
    } else {
      addSupplier({
        name: supName,
        email: supEmail,
        category: supCategory,
        actorName,
      });
      showToast({
        title: "Supplier added",
        description: `${supName.trim()} is now active for PO issuance.`,
        tone: "success",
      });
    }
    setSupModalOpen(false);
  };

  const handleToggleSupplier = (sup: SupplierRecord) => {
    toggleSupplierActive(sup.id, actorName);
    showToast({
      title: sup.is_active ? "Supplier deactivated" : "Supplier activated",
      description: `${sup.code} — ${sup.name}`,
      tone: "info",
    });
  };

  const openEditBudget = (dept: Department) => {
    setEditingDept(dept);
    setBudgetValue(String(dept.allocated_budget));
  };

  const handleSaveBudget = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDept) return;
    const numeric = Number.parseFloat(budgetValue);
    if (!Number.isFinite(numeric) || numeric < 0) return;

    updateDepartmentBudget(editingDept.id, numeric, actorName);
    showToast({
      title: `${editingDept.code} budget updated`,
      description: `New allocation: ${formatCurrency(numeric)}`,
      tone: "success",
    });
    setEditingDept(null);
  };

  const supplierColumns: DataTableColumn<SupplierRecord>[] = [
    {
      key: "code",
      header: "Vendor Code",
      render: (row) => <span className="erp-doc-id font-medium text-primary">{row.code}</span>,
    },
    {
      key: "name",
      header: "Supplier Name",
      render: (row) => <span className="font-medium text-ink">{row.name}</span>,
    },
    {
      key: "email",
      header: "Email",
      render: (row) => <span className="text-xs text-muted">{row.email ?? "—"}</span>,
    },
    {
      key: "category",
      header: "Category",
      render: (row) => (
        <span className="rounded-md bg-subtle px-2 py-0.5 text-[11px] font-medium text-ink">
          {row.category ?? "General"}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      align: "center",
      render: (row) => <StatusBadge status={row.is_active ? "active" : "inactive"} />,
    },
    ...(isFinance
      ? [
          {
            key: "actions",
            header: "Actions",
            align: "right" as const,
            render: (row: SupplierRecord) => (
              <div className="inline-flex items-center gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => openEditSupplier(row)}
                  aria-label={`Edit ${row.name}`}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleToggleSupplier(row)}
                >
                  {row.is_active ? "Deactivate" : "Activate"}
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            Master Data
          </h1>
          <p className="mt-1 text-sm text-muted">
            Epicor Vendor Master & department IDR budget allocations.
            {!isFinance && " (Read-only view — switch to Finance role to edit.)"}
          </p>
        </div>

        {isFinance && activeTab === "suppliers" && (
          <Button variant="primary" size="md" onClick={openAddSupplier}>
            <Plus className="h-4 w-4" />
            <span>Add Supplier</span>
          </Button>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-border">
        <button
          type="button"
          onClick={() => setActiveTab("suppliers")}
          className={cn(
            "inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-[1px]",
            activeTab === "suppliers"
              ? "border-primary text-primary"
              : "border-transparent text-muted hover:text-ink"
          )}
        >
          <Truck className="h-4 w-4" />
          <span>Suppliers</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("departments")}
          className={cn(
            "inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-[1px]",
            activeTab === "departments"
              ? "border-primary text-primary"
              : "border-transparent text-muted hover:text-ink"
          )}
        >
          <Building2 className="h-4 w-4" />
          <span>Departments & Budgets</span>
        </button>
      </div>

      {activeTab === "suppliers" ? (
        <DataTable
          columns={supplierColumns}
          data={suppliers}
          rowKey={(row) => row.id}
          emptyMessage="No suppliers found."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {departments.map((dept) => {
            const remaining = dept.allocated_budget - dept.used_budget;
            const utilization =
              dept.allocated_budget > 0
                ? (dept.used_budget / dept.allocated_budget) * 100
                : 0;
            const isOver = utilization > 100;
            const isWarning = utilization > 80 && !isOver;

            return (
              <Card key={dept.id}>
                <CardHeader>
                  <div>
                    <span className="rounded bg-subtle px-2 py-0.5 font-mono text-[10px] font-semibold text-ink">
                      {dept.code}
                    </span>
                    <CardTitle className="mt-2">{dept.name}</CardTitle>
                  </div>
                  {isFinance && (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditBudget(dept)}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      <span>Edit</span>
                    </Button>
                  )}
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-muted">Allocated Budget</span>
                      <span className="erp-amount font-semibold text-ink">
                        {formatCurrency(dept.allocated_budget)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted">Used Budget</span>
                      <span className="erp-amount text-muted">
                        {formatCurrency(dept.used_budget)}
                      </span>
                    </div>
                    <div className="flex justify-between pt-2 border-t border-border/70">
                      <span className="font-medium text-ink">Remaining</span>
                      <span
                        className={cn(
                          "erp-amount font-semibold",
                          isOver ? "text-status-rejected" : "text-primary"
                        )}
                      >
                        {formatCurrency(remaining)}
                      </span>
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-[11px] mb-1.5">
                      <span className="text-muted">Utilization</span>
                      <span
                        className={cn(
                          "font-mono font-semibold tabular-nums",
                          isOver
                            ? "text-status-rejected"
                            : isWarning
                              ? "text-status-pending"
                              : "text-primary"
                        )}
                      >
                        {utilization.toFixed(1)}%
                      </span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-subtle">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-300",
                          isOver
                            ? "bg-status-rejected"
                            : isWarning
                              ? "bg-status-pending"
                              : "bg-primary"
                        )}
                        style={{ width: `${Math.min(utilization, 100)}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {/* Supplier Add/Edit Modal */}
      {supModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#172221]/50 backdrop-blur-[2px]"
            onClick={() => setSupModalOpen(false)}
          />
          <form
            onSubmit={handleSaveSupplier}
            className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-elevated animate-slide-up space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-ink">
                {editingSup ? `Edit ${editingSup.code}` : "Add New Supplier"}
              </h3>
              <button
                type="button"
                onClick={() => setSupModalOpen(false)}
                className="text-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
                Supplier Name
              </label>
              <input
                type="text"
                required
                value={supName}
                onChange={(e) => setSupName(e.target.value)}
                className="w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={supEmail}
                onChange={(e) => setSupEmail(e.target.value)}
                className="w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
                Category
              </label>
              <input
                type="text"
                value={supCategory}
                onChange={(e) => setSupCategory(e.target.value)}
                placeholder="e.g., Packaging, Raw Materials, IT"
                className="w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSupModalOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Save Supplier
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Department Budget Modal */}
      {editingDept && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-[#172221]/50 backdrop-blur-[2px]"
            onClick={() => setEditingDept(null)}
          />
          <form
            onSubmit={handleSaveBudget}
            className="relative z-10 w-full max-w-md rounded-2xl border border-border bg-surface p-6 shadow-elevated animate-slide-up space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold text-ink">
                Edit {editingDept.code} Allocated Budget
              </h3>
              <button
                type="button"
                onClick={() => setEditingDept(null)}
                className="text-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-xs text-muted">{editingDept.name}</p>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-muted mb-1">
                Allocated Budget (IDR)
              </label>
              <input
                type="number"
                required
                min="0"
                step="1000000"
                value={budgetValue}
                onChange={(e) => setBudgetValue(e.target.value)}
                className="w-full rounded-lg border border-border bg-canvas px-3 py-2 text-sm font-mono tabular-nums text-ink focus:outline-none focus:ring-2 focus:ring-primary/30"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditingDept(null)}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Update Budget
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
