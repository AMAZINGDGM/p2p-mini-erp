import React from "react";
import { Check, X } from "lucide-react";
import type { ReqStatus } from "@/types/database";
import { cn } from "@/lib/utils";

const STEPS = [
  { key: "req", label: "Requisition" },
  { key: "approval", label: "Approval" },
  { key: "po", label: "PO Issued" },
  { key: "receipt", label: "Receipt" },
  { key: "invoice", label: "AP Invoice" },
  { key: "paid", label: "Paid" },
];

export interface P2PLifecycleStepperProps {
  status: ReqStatus;
  className?: string;
}

export function P2PLifecycleStepper({ status, className }: P2PLifecycleStepperProps) {
  const isRejected = status === "rejected";

  // Active index based on PR status
  const activeIndex =
    status === "draft"
      ? 0
      : status === "pending_approval"
        ? 1
        : status === "rejected"
          ? 1
          : status === "approved"
            ? 2
            : 2; // converted_to_po

  return (
    <div
      className={cn(
        "rounded-xl border border-border bg-surface p-4 sm:p-5 shadow-card overflow-x-auto",
        className
      )}
    >
      <div className="min-w-[600px] flex items-center justify-between gap-2">
        {STEPS.map((step, index) => {
          const isCompleted = !isRejected && index < activeIndex;
          const isCurrent = index === activeIndex;
          const isError = isRejected && index === 1;

          return (
            <React.Fragment key={step.key}>
              <div className="flex flex-col items-center gap-2 shrink-0">
                <div
                  className={cn(
                    "flex h-8 w-8 items-center justify-center rounded-full border text-xs font-mono font-semibold transition-colors",
                    isCompleted &&
                      "border-primary bg-primary text-white",
                    isCurrent &&
                      !isError &&
                      "border-amberwood bg-amberwood/15 text-[#8A5A2F] ring-4 ring-amberwood/10",
                    isError &&
                      "border-status-rejected bg-status-rejected text-white ring-4 ring-status-rejected/15",
                    !isCompleted &&
                      !isCurrent &&
                      "border-border bg-canvas text-muted"
                  )}
                >
                  {isCompleted ? (
                    <Check className="h-4 w-4" />
                  ) : isError ? (
                    <X className="h-4 w-4" />
                  ) : (
                    <span>0{index + 1}</span>
                  )}
                </div>
                <span
                  className={cn(
                    "text-[11px] font-medium whitespace-nowrap",
                    isCompleted && "text-primary",
                    isCurrent && !isError && "text-ink font-semibold",
                    isError && "text-status-rejected font-semibold",
                    !isCompleted && !isCurrent && "text-muted"
                  )}
                >
                  {isError ? "Rejected" : step.label}
                </span>
              </div>

              {index < STEPS.length - 1 && (
                <div
                  className={cn(
                    "h-[2px] flex-1 -mt-5 rounded-full transition-colors",
                    index < activeIndex && !isRejected
                      ? "bg-primary"
                      : "bg-border"
                  )}
                />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
