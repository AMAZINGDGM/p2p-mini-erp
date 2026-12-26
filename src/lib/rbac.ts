import type { UserRole } from "@/types/database";

export interface NavItemConfig {
  href: string;
  label: string;
  subtitle: string;
  allowedRoles: UserRole[];
  iconName:
    | "dashboard"
    | "requisitions"
    | "purchase-orders"
    | "receipts"
    | "ap-invoices"
    | "master-data"
    | "audit-logs";
}

export const ROLE_META: Record<
  UserRole,
  {
    label: string;
    shortTitle: string;
    description: string;
    demoEmail: string;
    demoName: string;
    badgeClass: string;
  }
> = {
  staff: {
    label: "Staff",
    shortTitle: "Requester",
    description: "Create & edit draft PRs, view own requisitions, read-only POs & Master Data.",
    demoEmail: "staff.ops@aurap2p.co.id",
    demoName: "Alya Kusuma",
    badgeClass: "bg-primary/10 text-primary border-primary/25",
  },
  manager: {
    label: "Manager",
    shortTitle: "Approver",
    description: "Approve/Reject PRs, convert PR to PO, record Goods Receipts, view all PRs/POs.",
    demoEmail: "manager.sc@aurap2p.co.id",
    demoName: "Bima Santoso",
    badgeClass: "bg-amberwood/15 text-[#8A5A2F] border-amberwood/30",
  },
  finance: {
    label: "Finance",
    shortTitle: "Controller",
    description: "Full Master Data CRUD, AP Invoice & Payment entry, and full Audit Logs.",
    demoEmail: "finance.ctrl@aurap2p.co.id",
    demoName: "Clara Wijaya",
    badgeClass: "bg-[#0F766E]/10 text-status-approved border-[#0F766E]/25",
  },
};

export const NAV_ITEMS: NavItemConfig[] = [
  {
    href: "/",
    label: "Overview",
    subtitle: "Executive P2P control tower",
    allowedRoles: ["staff", "manager", "finance"],
    iconName: "dashboard",
  },
  {
    href: "/requisitions",
    label: "Requisitions",
    subtitle: "Purchase requisition lifecycle",
    allowedRoles: ["staff", "manager", "finance"],
    iconName: "requisitions",
  },
  {
    href: "/purchase-orders",
    label: "Purchase Orders",
    subtitle: "Issued supplier commitments",
    allowedRoles: ["staff", "manager", "finance"],
    iconName: "purchase-orders",
  },
  {
    href: "/receipts",
    label: "Receipts",
    subtitle: "Goods receipt & GRN verification",
    allowedRoles: ["manager", "finance"],
    iconName: "receipts",
  },
  {
    href: "/ap-invoices",
    label: "AP Invoices",
    subtitle: "3-way match & payment entry",
    allowedRoles: ["finance"],
    iconName: "ap-invoices",
  },
  {
    href: "/master-data",
    label: "Master Data",
    subtitle: "Suppliers & department budgets",
    allowedRoles: ["staff", "manager", "finance"],
    iconName: "master-data",
  },
  {
    href: "/audit-logs",
    label: "Audit Logs",
    subtitle: "Immutable compliance trail",
    allowedRoles: ["finance"],
    iconName: "audit-logs",
  },
];

export function canAccessRoute(pathname: string, role: UserRole): boolean {
  const match = NAV_ITEMS.find((item) =>
    item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
  );
  if (!match) return true;
  return match.allowedRoles.includes(role);
}

export function getRouteMeta(pathname: string): NavItemConfig {
  return (
    NAV_ITEMS.find((item) =>
      item.href === "/" ? pathname === "/" : pathname.startsWith(item.href)
    ) ?? NAV_ITEMS[0]
  );
}
