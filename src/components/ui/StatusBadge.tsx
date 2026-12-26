import React from "react";
import { cn } from "@/lib/utils";
import type { ReqStatus, PoStatus } from "@/types/database";

export type BadgeStatus =
  | ReqStatus
  | PoStatus
  | "active"
  | "inactive"
  | "overbudget"
  | "unpaid";

const STATUS_STYLES: Record<
  BadgeStatus,
  { label: string; className: string; dotClassName: string }
> = {
  draft: {
    label: "Draft",
    className: "bg-subtle text-muted border-border",
    dotClassName: "bg-muted",
  },
  pending_approval: {
    label: "Pending Approval",
    className: "bg-[#C27D2C]/10 text-[#9A601B] border-[#C27D2C]/25",
    dotClassName: "bg-status-pending",
  },
  approved: {
    label: "Approved",
    className: "bg-[#0F766E]/10 text-status-approved border-[#0F766E]/25",
    dotClassName: "bg-status-approved",
  },
  rejected: {
    label: "Rejected",
    className: "bg-[#B84A39]/10 text-status-rejected border-[#B84A39]/25",
    dotClassName: "bg-status-rejected",
  },
  converted_to_po: {
    label: "Converted to PO",
    className: "bg-primary/10 text-primary border-primary/25",
    dotClassName: "bg-primary",
  },
  issued: {
    label: "Issued",
    className: "bg-primary/10 text-primary border-primary/25",
    dotClassName: "bg-primary",
  },
  received: {
    label: "Received",
    className: "bg-amberwood/15 text-[#8A5A2F] border-amberwood/30",
    dotClassName: "bg-amberwood",
  },
  invoiced: {
    label: "Invoiced",
    className: "bg-[#C27D2C]/10 text-[#9A601B] border-[#C27D2C]/25",
    dotClassName: "bg-status-pending",
  },
  paid: {
    label: "Paid",
    className: "bg-[#0F766E]/10 text-status-approved border-[#0F766E]/25",
    dotClassName: "bg-status-approved",
  },
  active: {
    label: "Active",
    className: "bg-[#0F766E]/10 text-status-approved border-[#0F766E]/25",
    dotClassName: "bg-status-approved",
  },
  inactive: {
    label: "Inactive",
    className: "bg-subtle text-muted border-border",
    dotClassName: "bg-muted",
  },
  overbudget: {
    label: "Overbudget",
    className: "bg-[#B84A39]/10 text-status-rejected border-[#B84A39]/25",
    dotClassName: "bg-status-rejected",
  },
  unpaid: {
    label: "Unpaid",
    className: "bg-[#C27D2C]/10 text-[#9A601B] border-[#C27D2C]/25",
    dotClassName: "bg-status-pending",
  },
};

export interface StatusBadgeProps {
  status: BadgeStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const style = STATUS_STYLES[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap tracking-wide",
        style.className,
        className
      )}
    >
      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", style.dotClassName)} />
      {style.label}
    </span>
  );
}
