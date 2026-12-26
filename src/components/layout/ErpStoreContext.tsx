"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type {
  AuditLog,
  Department,
  PoStatus,
  ReqStatus,
  Supplier,
} from "@/types/database";
import {
  generateInvNumber,
  generatePoNumber,
  generateRcvNumber,
  generateReqNumber,
} from "@/lib/utils";

const STORAGE_KEY = "aurap2p_erp_store_v2";

export interface PrLineItem {
  id: string;
  line_number: number;
  description: string;
  unit_of_measure: string;
  quantity: number;
  unit_price: number;
  subtotal: number;
}

export interface PrRecord {
  id: string;
  req_number: string;
  title: string;
  department_id: string;
  requester_name: string;
  requester_email: string;
  supplier_id: string | null;
  status: ReqStatus;
  total_amount: number;
  needed_by_date: string;
  notes: string;
  rejection_reason: string | null;
  approved_by: string | null;
  approved_at: string | null;
  created_at: string;
  lines: PrLineItem[];
}

export interface PoRecord {
  id: string;
  po_number: string;
  requisition_id: string | null;
  req_number: string | null;
  department_id: string;
  supplier_id: string;
  issued_by: string;
  status: PoStatus;
  total_amount: number;
  expected_delivery_date: string | null;
  notes: string;
  created_at: string;
}

export interface ReceiptRecord {
  id: string;
  rcv_number: string;
  purchase_order_id: string;
  po_number: string;
  received_by: string;
  received_date: string;
  delivery_note_ref: string;
  condition_notes: string;
  created_at: string;
}

export interface ApInvoiceRecord {
  id: string;
  inv_number: string;
  purchase_order_id: string;
  po_number: string;
  department_id: string;
  supplier_id: string;
  supplier_invoice_ref: string;
  invoice_date: string;
  due_date: string;
  amount: number;
  is_paid: boolean;
  paid_at: string | null;
  recorded_by: string;
  notes: string;
  created_at: string;
}

export interface CreateRequisitionInput {
  title: string;
  department_id: string;
  supplier_id: string | null;
  requester_name: string;
  requester_email: string;
  needed_by_date: string;
  notes: string;
  status: "draft" | "pending_approval";
  lines: Array<{
    description: string;
    unit_of_measure: string;
    quantity: number;
    unit_price: number;
  }>;
}

export interface SupplierRecord extends Supplier {
  category?: string;
}

interface ErpStoreState {
  departments: Department[];
  suppliers: SupplierRecord[];
  requisitions: PrRecord[];
  purchaseOrders: PoRecord[];
  receipts: ReceiptRecord[];
  apInvoices: ApInvoiceRecord[];
  auditLogs: AuditLog[];
}

const INITIAL_DEPARTMENTS: Department[] = [
  {
    id: "dept-ops",
    code: "OPS",
    name: "Operations & Supply Chain",
    allocated_budget: 450000000,
    used_budget: 142500000,
    is_active: true,
    created_at: "2026-01-10T08:00:00Z",
    updated_at: "2026-12-20T09:00:00Z",
  },
  {
    id: "dept-it",
    code: "IT",
    name: "Information Technology",
    allocated_budget: 320000000,
    used_budget: 268000000,
    is_active: true,
    created_at: "2026-01-10T08:00:00Z",
    updated_at: "2026-12-20T09:00:00Z",
  },
  {
    id: "dept-mkt",
    code: "MKT",
    name: "Brand & Commercial",
    allocated_budget: 280000000,
    used_budget: 64200000,
    is_active: true,
    created_at: "2026-01-10T08:00:00Z",
    updated_at: "2026-12-20T09:00:00Z",
  },
];

const INITIAL_SUPPLIERS: SupplierRecord[] = [
  {
    id: "sup-001",
    code: "SUP-001",
    name: "PT Nusantara Botani Aromatics",
    category: "Raw Materials",
    contact_name: "Raka Pratama",
    email: "procurement@nusantarabotani.co.id",
    phone: "+62-21-5550-1820",
    address: "Jl. Jend. Sudirman Kav. 52, Jakarta Selatan",
    tax_id: "01.234.567.8-012.000",
    payment_terms_days: 30,
    is_active: true,
    created_at: "2026-01-12T08:00:00Z",
    updated_at: "2026-12-01T08:00:00Z",
  },
  {
    id: "sup-002",
    code: "SUP-002",
    name: "CV Presisi Kemasan Mandiri",
    category: "Packaging",
    contact_name: "Nadia Wijaya",
    email: "sales@presisikemasan.id",
    phone: "+62-22-4210-9940",
    address: "Kawasan Industri Gedebage No. 18, Bandung",
    tax_id: "02.876.543.2-421.000",
    payment_terms_days: 45,
    is_active: true,
    created_at: "2026-01-12T08:00:00Z",
    updated_at: "2026-12-01T08:00:00Z",
  },
  {
    id: "sup-003",
    code: "SUP-003",
    name: "PT Graha Teknologi Sentosa",
    category: "IT Hardware",
    contact_name: "Dimas Saputra",
    email: "enterprise@grahateknologi.co.id",
    phone: "+62-31-8430-7711",
    address: "Jl. HR Muhammad No. 88, Surabaya",
    tax_id: "03.112.998.4-609.000",
    payment_terms_days: 14,
    is_active: true,
    created_at: "2026-01-12T08:00:00Z",
    updated_at: "2026-12-01T08:00:00Z",
  },
];

const INITIAL_REQUISITIONS: PrRecord[] = [
  {
    id: "req-1001",
    req_number: "REQ-2026-0041",
    title: "Q1 Frosted Amber Glass Flacons (50ml)",
    department_id: "dept-ops",
    requester_name: "Alya Kusuma",
    requester_email: "staff.ops@aurap2p.co.id",
    supplier_id: "sup-002",
    status: "pending_approval",
    total_amount: 68500000,
    needed_by_date: "2027-01-15",
    notes: "Primary packaging batch for Signature Eau de Parfum restock.",
    rejection_reason: null,
    approved_by: null,
    approved_at: null,
    created_at: "2026-12-22T09:30:00Z",
    lines: [
      {
        id: "l-1",
        line_number: 1,
        description: "50ml Frosted Amber Glass Bottle — Heavy Base",
        unit_of_measure: "PCS",
        quantity: 2500,
        unit_price: 22000,
        subtotal: 55000000,
      },
      {
        id: "l-2",
        line_number: 2,
        description: "Brushed Brass Magnetic Cap Collar",
        unit_of_measure: "PCS",
        quantity: 2500,
        unit_price: 5400,
        subtotal: 13500000,
      },
    ],
  },
  {
    id: "req-1002",
    req_number: "REQ-2026-0040",
    title: "Warehouse Barcode Scanner Upgrade",
    department_id: "dept-it",
    requester_name: "Alya Kusuma",
    requester_email: "staff.ops@aurap2p.co.id",
    supplier_id: "sup-003",
    status: "approved",
    total_amount: 42000000,
    needed_by_date: "2027-01-08",
    notes: "Replacing legacy 1D scanners with wireless 2D imagers for GRN bay.",
    rejection_reason: null,
    approved_by: "Bima Santoso",
    approved_at: "2026-12-21T14:20:00Z",
    created_at: "2026-12-19T11:15:00Z",
    lines: [
      {
        id: "l-3",
        line_number: 1,
        description: "Industrial 2D Wireless Barcode Scanner + Cradle",
        unit_of_measure: "UNIT",
        quantity: 6,
        unit_price: 7000000,
        subtotal: 42000000,
      },
    ],
  },
  {
    id: "req-1003",
    req_number: "REQ-2026-0039",
    title: "Botanical Essence Trial Samples (Cedar & Vetiver)",
    department_id: "dept-mkt",
    requester_name: "Alya Kusuma",
    requester_email: "staff.ops@aurap2p.co.id",
    supplier_id: "sup-001",
    status: "draft",
    total_amount: 18500000,
    needed_by_date: "2027-01-25",
    notes: "Draft requisition for upcoming showroom launch collection.",
    rejection_reason: null,
    approved_by: null,
    approved_at: null,
    created_at: "2026-12-24T16:00:00Z",
    lines: [
      {
        id: "l-4",
        line_number: 1,
        description: "Cold-Pressed Vetiver Oil Concentrate (1L)",
        unit_of_measure: "BTL",
        quantity: 5,
        unit_price: 2500000,
        subtotal: 12500000,
      },
      {
        id: "l-5",
        line_number: 2,
        description: "Atlas Cedarwood Absolute (500ml)",
        unit_of_measure: "BTL",
        quantity: 4,
        unit_price: 1500000,
        subtotal: 6000000,
      },
    ],
  },
  {
    id: "req-1004",
    req_number: "REQ-2026-0038",
    title: "Luxury Retail Display Plinths — Senayan Flagship",
    department_id: "dept-mkt",
    requester_name: "Alya Kusuma",
    requester_email: "staff.ops@aurap2p.co.id",
    supplier_id: "sup-002",
    status: "rejected",
    total_amount: 95000000,
    needed_by_date: "2027-01-12",
    notes: "Custom travertine stone & walnut plinth set.",
    rejection_reason: "Deferred to Q2 capex cycle; request quote revision from two vendors.",
    approved_by: "Bima Santoso",
    approved_at: "2026-12-18T10:05:00Z",
    created_at: "2026-12-15T13:45:00Z",
    lines: [
      {
        id: "l-6",
        line_number: 1,
        description: "Travertine & Amber Wood Display Plinth (Large)",
        unit_of_measure: "UNIT",
        quantity: 5,
        unit_price: 19000000,
        subtotal: 95000000,
      },
    ],
  },
];

const INITIAL_PURCHASE_ORDERS: PoRecord[] = [
  {
    id: "po-2001",
    po_number: "PO-2026-0018",
    requisition_id: null,
    req_number: "REQ-2026-0035",
    department_id: "dept-ops",
    supplier_id: "sup-001",
    issued_by: "Bima Santoso",
    status: "received",
    total_amount: 34500000,
    expected_delivery_date: "2026-12-28",
    notes: "Essential oil replenishment — batch verified at receiving dock.",
    created_at: "2026-12-14T10:00:00Z",
  },
];

const INITIAL_RECEIPTS: ReceiptRecord[] = [
  {
    id: "rcv-3001",
    rcv_number: "RCV-2026-0012",
    purchase_order_id: "po-2001",
    po_number: "PO-2026-0018",
    received_by: "Bima Santoso",
    received_date: "2026-12-20",
    delivery_note_ref: "SJ-NBA-2026-884",
    condition_notes: "All cartons sealed and intact.",
    created_at: "2026-12-20T15:10:00Z",
  },
];

const INITIAL_AUDIT_LOGS: AuditLog[] = [
  {
    id: "aud-1",
    actor_id: "Alya Kusuma",
    action: "SUBMIT_PR",
    entity_type: "PR",
    entity_id: "req-1001",
    doc_number: "REQ-2026-0041",
    metadata: { notes: "Submitted for manager approval (within OPS budget)." },
    created_at: "2026-12-22T09:35:00Z",
  },
  {
    id: "aud-2",
    actor_id: "Bima Santoso",
    action: "APPROVE_PR",
    entity_type: "PR",
    entity_id: "req-1002",
    doc_number: "REQ-2026-0040",
    metadata: { notes: "Approved for immediate PO conversion." },
    created_at: "2026-12-21T14:20:00Z",
  },
  {
    id: "aud-3",
    actor_id: "Bima Santoso",
    action: "RECEIVE_PO",
    entity_type: "RCV",
    entity_id: "po-2001",
    doc_number: "RCV-2026-0012",
    metadata: { notes: "Goods received for PO-2026-0018 (SJ-NBA-2026-884)." },
    created_at: "2026-12-20T15:10:00Z",
  },
];

interface ErpStoreContextValue extends ErpStoreState {
  createRequisition: (input: CreateRequisitionInput, actorName: string) => PrRecord;
  updateRequisitionStatus: (params: {
    id: string;
    status: ReqStatus;
    actorName: string;
    action: string;
    notes: string;
    rejectionReason?: string;
  }) => void;
  addSupplier: (input: {
    name: string;
    email: string;
    category: string;
    actorName: string;
  }) => SupplierRecord;
  updateSupplier: (input: {
    id: string;
    name: string;
    email: string;
    category: string;
    actorName: string;
  }) => void;
  toggleSupplierActive: (id: string, actorName: string) => void;
  updateDepartmentBudget: (id: string, allocatedBudget: number, actorName: string) => void;
  convertPrToPo: (params: {
    prId: string;
    supplierId: string;
    actorName: string;
  }) => PoRecord | null;
  recordReceipt: (params: {
    poId: string;
    deliveryNoteRef: string;
    conditionNotes: string;
    actorName: string;
  }) => ReceiptRecord | null;
  createApInvoice: (params: {
    poId: string;
    supplierInvoiceRef: string;
    amount: number;
    dueDate: string;
    notes: string;
    actorName: string;
  }) => ApInvoiceRecord | null;
  confirmPayment: (params: { invoiceId: string; actorName: string }) => void;
  getDepartmentById: (id: string) => Department | undefined;
  getSupplierById: (id: string | null) => SupplierRecord | undefined;
  getPoById: (id: string) => PoRecord | undefined;
}

const ErpStoreContext = createContext<ErpStoreContextValue | undefined>(undefined);

export function ErpStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<ErpStoreState>({
    departments: INITIAL_DEPARTMENTS,
    suppliers: INITIAL_SUPPLIERS,
    requisitions: INITIAL_REQUISITIONS,
    purchaseOrders: INITIAL_PURCHASE_ORDERS,
    receipts: INITIAL_RECEIPTS,
    apInvoices: [],
    auditLogs: INITIAL_AUDIT_LOGS,
  });

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ErpStoreState;
        if (parsed && Array.isArray(parsed.requisitions) && Array.isArray(parsed.purchaseOrders)) {
          setState(parsed);
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const persist = useCallback((next: ErpStoreState) => {
    setState(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }, []);

  const createRequisition = useCallback(
    (input: CreateRequisitionInput, actorName: string): PrRecord => {
      const nextSeq = 42 + state.requisitions.length;
      const reqNumber = generateReqNumber(nextSeq, 2026);
      const id = `req-${Date.now()}`;
      const now = new Date().toISOString();

      const lines: PrLineItem[] = input.lines.map((line, index) => ({
        id: `line-${Date.now()}-${index}`,
        line_number: index + 1,
        description: line.description.trim(),
        unit_of_measure: line.unit_of_measure || "EA",
        quantity: Number(line.quantity) || 0,
        unit_price: Number(line.unit_price) || 0,
        subtotal: (Number(line.quantity) || 0) * (Number(line.unit_price) || 0),
      }));

      const totalAmount = lines.reduce((sum, l) => sum + l.subtotal, 0);

      const newRecord: PrRecord = {
        id,
        req_number: reqNumber,
        title: input.title.trim(),
        department_id: input.department_id,
        requester_name: input.requester_name,
        requester_email: input.requester_email,
        supplier_id: input.supplier_id,
        status: input.status,
        total_amount: totalAmount,
        needed_by_date: input.needed_by_date,
        notes: input.notes.trim(),
        rejection_reason: null,
        approved_by: null,
        approved_at: null,
        created_at: now,
        lines,
      };

      const logEntry: AuditLog = {
        id: `aud-${Date.now()}`,
        actor_id: actorName,
        action: input.status === "draft" ? "CREATE_DRAFT_PR" : "SUBMIT_PR",
        entity_type: "PR",
        entity_id: id,
        doc_number: reqNumber,
        metadata: {
          notes:
            input.status === "draft"
              ? `Created draft requisition "${newRecord.title}".`
              : `Submitted requisition "${newRecord.title}" for manager approval.`,
          total_amount: totalAmount,
        },
        created_at: now,
      };

      persist({
        ...state,
        requisitions: [newRecord, ...state.requisitions],
        auditLogs: [logEntry, ...state.auditLogs],
      });

      return newRecord;
    },
    [persist, state]
  );

  const updateRequisitionStatus = useCallback(
    ({
      id,
      status,
      actorName,
      action,
      notes,
      rejectionReason,
    }: {
      id: string;
      status: ReqStatus;
      actorName: string;
      action: string;
      notes: string;
      rejectionReason?: string;
    }) => {
      const target = state.requisitions.find((r) => r.id === id);
      if (!target) return;
      const now = new Date().toISOString();

      const updatedRequisitions = state.requisitions.map((req) =>
        req.id !== id
          ? req
          : {
              ...req,
              status,
              approved_by:
                status === "approved" || status === "rejected" ? actorName : req.approved_by,
              approved_at:
                status === "approved" || status === "rejected" ? now : req.approved_at,
              rejection_reason:
                status === "rejected" ? (rejectionReason ?? notes) : req.rejection_reason,
            }
      );

      const logEntry: AuditLog = {
        id: `aud-${Date.now()}`,
        actor_id: actorName,
        action,
        entity_type: "PR",
        entity_id: target.id,
        doc_number: target.req_number,
        metadata: { notes },
        created_at: now,
      };

      persist({
        ...state,
        requisitions: updatedRequisitions,
        auditLogs: [logEntry, ...state.auditLogs],
      });
    },
    [persist, state]
  );

  const addSupplier = useCallback(
    (input: { name: string; email: string; category: string; actorName: string }) => {
      const now = new Date().toISOString();
      const code = `SUP-${String(state.suppliers.length + 1).padStart(3, "0")}`;
      const newSup: SupplierRecord = {
        id: `sup-${Date.now()}`,
        code,
        name: input.name.trim(),
        category: input.category.trim() || "General",
        contact_name: null,
        email: input.email.trim(),
        phone: null,
        address: null,
        tax_id: null,
        payment_terms_days: 30,
        is_active: true,
        created_at: now,
        updated_at: now,
      };

      const logEntry: AuditLog = {
        id: `aud-${Date.now()}`,
        actor_id: input.actorName,
        action: "CREATE_SUPPLIER",
        entity_type: "SUPPLIER",
        entity_id: newSup.id,
        doc_number: code,
        metadata: { notes: `Added supplier "${newSup.name}" (${newSup.category}).` },
        created_at: now,
      };

      persist({
        ...state,
        suppliers: [newSup, ...state.suppliers],
        auditLogs: [logEntry, ...state.auditLogs],
      });
      return newSup;
    },
    [persist, state]
  );

  const updateSupplier = useCallback(
    (input: { id: string; name: string; email: string; category: string; actorName: string }) => {
      const now = new Date().toISOString();
      const target = state.suppliers.find((s) => s.id === input.id);
      if (!target) return;

      const updatedSuppliers = state.suppliers.map((s) =>
        s.id !== input.id
          ? s
          : {
              ...s,
              name: input.name.trim(),
              email: input.email.trim(),
              category: input.category.trim() || "General",
              updated_at: now,
            }
      );

      const logEntry: AuditLog = {
        id: `aud-${Date.now()}`,
        actor_id: input.actorName,
        action: "UPDATE_SUPPLIER",
        entity_type: "SUPPLIER",
        entity_id: target.id,
        doc_number: target.code,
        metadata: { notes: `Updated supplier "${input.name.trim()}".` },
        created_at: now,
      };

      persist({
        ...state,
        suppliers: updatedSuppliers,
        auditLogs: [logEntry, ...state.auditLogs],
      });
    },
    [persist, state]
  );

  const toggleSupplierActive = useCallback(
    (id: string, actorName: string) => {
      const now = new Date().toISOString();
      const target = state.suppliers.find((s) => s.id === id);
      if (!target) return;
      const nextActive = !target.is_active;

      const updatedSuppliers = state.suppliers.map((s) =>
        s.id !== id ? s : { ...s, is_active: nextActive, updated_at: now }
      );

      const logEntry: AuditLog = {
        id: `aud-${Date.now()}`,
        actor_id: actorName,
        action: nextActive ? "ACTIVATE_SUPPLIER" : "DEACTIVATE_SUPPLIER",
        entity_type: "SUPPLIER",
        entity_id: target.id,
        doc_number: target.code,
        metadata: {
          notes: `${nextActive ? "Activated" : "Deactivated"} supplier "${target.name}".`,
        },
        created_at: now,
      };

      persist({
        ...state,
        suppliers: updatedSuppliers,
        auditLogs: [logEntry, ...state.auditLogs],
      });
    },
    [persist, state]
  );

  const updateDepartmentBudget = useCallback(
    (id: string, allocatedBudget: number, actorName: string) => {
      const now = new Date().toISOString();
      const target = state.departments.find((d) => d.id === id);
      if (!target) return;

      const updatedDepts = state.departments.map((d) =>
        d.id !== id ? d : { ...d, allocated_budget: allocatedBudget, updated_at: now }
      );

      const logEntry: AuditLog = {
        id: `aud-${Date.now()}`,
        actor_id: actorName,
        action: "UPDATE_BUDGET",
        entity_type: "DEPARTMENT",
        entity_id: target.id,
        doc_number: target.code,
        metadata: {
          notes: `Updated ${target.code} allocated budget to IDR ${allocatedBudget.toLocaleString("id-ID")}.`,
        },
        created_at: now,
      };

      persist({
        ...state,
        departments: updatedDepts,
        auditLogs: [logEntry, ...state.auditLogs],
      });
    },
    [persist, state]
  );

  const convertPrToPo = useCallback(
    ({ prId, supplierId, actorName }: { prId: string; supplierId: string; actorName: string }) => {
      const pr = state.requisitions.find((r) => r.id === prId);
      const supplier = state.suppliers.find((s) => s.id === supplierId);
      if (!pr || !supplier || pr.status !== "approved") return null;

      const now = new Date().toISOString();
      const poNumber = generatePoNumber(19 + state.purchaseOrders.length, 2026);
      const newPo: PoRecord = {
        id: `po-${Date.now()}`,
        po_number: poNumber,
        requisition_id: pr.id,
        req_number: pr.req_number,
        department_id: pr.department_id,
        supplier_id: supplier.id,
        issued_by: actorName,
        status: "issued",
        total_amount: pr.total_amount,
        expected_delivery_date: pr.needed_by_date || null,
        notes: pr.notes,
        created_at: now,
      };

      const updatedPrs = state.requisitions.map((r) =>
        r.id !== pr.id ? r : { ...r, status: "converted_to_po" as ReqStatus, supplier_id: supplier.id }
      );

      const logEntry: AuditLog = {
        id: `aud-${Date.now()}`,
        actor_id: actorName,
        action: "CONVERT_PR_TO_PO",
        entity_type: "PO",
        entity_id: newPo.id,
        doc_number: poNumber,
        metadata: {
          notes: `Converted ${pr.req_number} to ${poNumber} for supplier ${supplier.name}.`,
        },
        created_at: now,
      };

      persist({
        ...state,
        requisitions: updatedPrs,
        purchaseOrders: [newPo, ...state.purchaseOrders],
        auditLogs: [logEntry, ...state.auditLogs],
      });

      return newPo;
    },
    [persist, state]
  );

  const recordReceipt = useCallback(
    ({
      poId,
      deliveryNoteRef,
      conditionNotes,
      actorName,
    }: {
      poId: string;
      deliveryNoteRef: string;
      conditionNotes: string;
      actorName: string;
    }) => {
      const po = state.purchaseOrders.find((p) => p.id === poId);
      if (!po || po.status !== "issued") return null;

      const now = new Date().toISOString();
      const rcvNumber = generateRcvNumber(13 + state.receipts.length, 2026);
      const newRcv: ReceiptRecord = {
        id: `rcv-${Date.now()}`,
        rcv_number: rcvNumber,
        purchase_order_id: po.id,
        po_number: po.po_number,
        received_by: actorName,
        received_date: now.slice(0, 10),
        delivery_note_ref: deliveryNoteRef.trim(),
        condition_notes: conditionNotes.trim() || "Received in good condition.",
        created_at: now,
      };

      const updatedPos = state.purchaseOrders.map((p) =>
        p.id !== po.id ? p : { ...p, status: "received" as PoStatus }
      );

      const logEntry: AuditLog = {
        id: `aud-${Date.now()}`,
        actor_id: actorName,
        action: "RECEIVE_PO",
        entity_type: "RCV",
        entity_id: newRcv.id,
        doc_number: rcvNumber,
        metadata: {
          notes: `Marked ${po.po_number} as received (${newRcv.delivery_note_ref || "GRN logged"}).`,
        },
        created_at: now,
      };

      persist({
        ...state,
        purchaseOrders: updatedPos,
        receipts: [newRcv, ...state.receipts],
        auditLogs: [logEntry, ...state.auditLogs],
      });

      return newRcv;
    },
    [persist, state]
  );

  const createApInvoice = useCallback(
    ({
      poId,
      supplierInvoiceRef,
      amount,
      dueDate,
      notes,
      actorName,
    }: {
      poId: string;
      supplierInvoiceRef: string;
      amount: number;
      dueDate: string;
      notes: string;
      actorName: string;
    }) => {
      const po = state.purchaseOrders.find((p) => p.id === poId);
      if (!po || po.status !== "received") return null;

      const now = new Date().toISOString();
      const invNumber = generateInvNumber(1 + state.apInvoices.length, 2026);
      const newInv: ApInvoiceRecord = {
        id: `inv-${Date.now()}`,
        inv_number: invNumber,
        purchase_order_id: po.id,
        po_number: po.po_number,
        department_id: po.department_id,
        supplier_id: po.supplier_id,
        supplier_invoice_ref: supplierInvoiceRef.trim(),
        invoice_date: now.slice(0, 10),
        due_date: dueDate,
        amount,
        is_paid: false,
        paid_at: null,
        recorded_by: actorName,
        notes: notes.trim(),
        created_at: now,
      };

      const updatedPos = state.purchaseOrders.map((p) =>
        p.id !== po.id ? p : { ...p, status: "invoiced" as PoStatus }
      );

      const logEntry: AuditLog = {
        id: `aud-${Date.now()}`,
        actor_id: actorName,
        action: "CREATE_AP_INVOICE",
        entity_type: "INV",
        entity_id: newInv.id,
        doc_number: invNumber,
        metadata: {
          notes: `Recorded AP Invoice ${invNumber} (Ref: ${newInv.supplier_invoice_ref}) for ${po.po_number}.`,
          amount,
        },
        created_at: now,
      };

      persist({
        ...state,
        purchaseOrders: updatedPos,
        apInvoices: [newInv, ...state.apInvoices],
        auditLogs: [logEntry, ...state.auditLogs],
      });

      return newInv;
    },
    [persist, state]
  );

  const confirmPayment = useCallback(
    ({ invoiceId, actorName }: { invoiceId: string; actorName: string }) => {
      const inv = state.apInvoices.find((i) => i.id === invoiceId);
      if (!inv || inv.is_paid) return;

      const now = new Date().toISOString();

      const updatedInvoices = state.apInvoices.map((i) =>
        i.id !== inv.id ? i : { ...i, is_paid: true, paid_at: now }
      );

      const updatedPos = state.purchaseOrders.map((p) =>
        p.id !== inv.purchase_order_id ? p : { ...p, status: "paid" as PoStatus }
      );

      // Atomically increment department used_budget by billed amount
      const updatedDepts = state.departments.map((d) =>
        d.id !== inv.department_id
          ? d
          : { ...d, used_budget: d.used_budget + inv.amount, updated_at: now }
      );

      const dept = state.departments.find((d) => d.id === inv.department_id);

      const logEntry: AuditLog = {
        id: `aud-${Date.now()}`,
        actor_id: actorName,
        action: "CONFIRM_PAYMENT",
        entity_type: "INV",
        entity_id: inv.id,
        doc_number: inv.inv_number,
        metadata: {
          notes: `Payment confirmed for ${inv.inv_number} (${inv.po_number}). Deducted IDR ${inv.amount.toLocaleString("id-ID")} from ${dept?.code ?? "DEPT"} budget.`,
          amount: inv.amount,
        },
        created_at: now,
      };

      persist({
        ...state,
        apInvoices: updatedInvoices,
        purchaseOrders: updatedPos,
        departments: updatedDepts,
        auditLogs: [logEntry, ...state.auditLogs],
      });
    },
    [persist, state]
  );

  const getDepartmentById = useCallback(
    (id: string) => state.departments.find((d) => d.id === id),
    [state.departments]
  );

  const getSupplierById = useCallback(
    (id: string | null) => (id ? state.suppliers.find((s) => s.id === id) : undefined),
    [state.suppliers]
  );

  const getPoById = useCallback(
    (id: string) => state.purchaseOrders.find((p) => p.id === id),
    [state.purchaseOrders]
  );

  return (
    <ErpStoreContext.Provider
      value={{
        ...state,
        createRequisition,
        updateRequisitionStatus,
        addSupplier,
        updateSupplier,
        toggleSupplierActive,
        updateDepartmentBudget,
        convertPrToPo,
        recordReceipt,
        createApInvoice,
        confirmPayment,
        getDepartmentById,
        getSupplierById,
        getPoById,
      }}
    >
      {children}
    </ErpStoreContext.Provider>
  );
}

export function useErpStore() {
  const ctx = useContext(ErpStoreContext);
  if (!ctx) {
    throw new Error("useErpStore must be used within an ErpStoreProvider");
  }
  return ctx;
}
