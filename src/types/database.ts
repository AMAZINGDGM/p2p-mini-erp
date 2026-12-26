export type UserRole = "staff" | "manager" | "finance";

export type ReqStatus =
  | "draft"
  | "pending_approval"
  | "approved"
  | "rejected"
  | "converted_to_po";

export type PoStatus = "issued" | "received" | "invoiced" | "paid";

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  department_id: string | null;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

export interface Department {
  id: string;
  code: string;
  name: string;
  allocated_budget: number;
  used_budget: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Supplier {
  id: string;
  code: string;
  name: string;
  contact_name: string | null;
  email: string | null;
  phone: string | null;
  address: string | null;
  tax_id: string | null;
  payment_terms_days: number;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Requisition {
  id: string;
  req_number: string;
  department_id: string;
  requester_id: string;
  supplier_id: string | null;
  status: ReqStatus;
  total_amount: number;
  currency: string;
  needed_by_date: string | null;
  notes: string | null;
  approved_by: string | null;
  approved_at: string | null;
  rejection_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface RequisitionLine {
  id: string;
  requisition_id: string;
  line_number: number;
  item_code: string | null;
  description: string;
  unit_of_measure: string;
  quantity: number;
  unit_price: number;
  /** Generated column in PostgreSQL: quantity * unit_price */
  subtotal: number;
  created_at: string;
}

export interface PurchaseOrder {
  id: string;
  po_number: string;
  requisition_id: string | null;
  department_id: string;
  supplier_id: string;
  issued_by: string;
  status: PoStatus;
  total_amount: number;
  currency: string;
  expected_delivery_date: string | null;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface Receipt {
  id: string;
  rcv_number: string;
  purchase_order_id: string;
  received_by: string;
  received_date: string;
  delivery_note_ref: string | null;
  condition_notes: string | null;
  is_complete: boolean;
  created_at: string;
}

export interface ApInvoice {
  id: string;
  inv_number: string;
  purchase_order_id: string;
  receipt_id: string | null;
  supplier_id: string;
  supplier_invoice_ref: string;
  invoice_date: string;
  due_date: string;
  amount: number;
  currency: string;
  is_paid: boolean;
  paid_at: string | null;
  recorded_by: string;
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  doc_number: string | null;
  metadata: Record<string, unknown> | null;
  created_at: string;
}

/**
 * Convenience joined types for UI modules.
 */
export interface RequisitionWithDetails extends Requisition {
  department?: Pick<Department, "id" | "code" | "name">;
  requester?: Pick<Profile, "id" | "full_name" | "email">;
  supplier?: Pick<Supplier, "id" | "code" | "name"> | null;
  lines?: RequisitionLine[];
}

export interface PurchaseOrderWithDetails extends PurchaseOrder {
  department?: Pick<Department, "id" | "code" | "name">;
  supplier?: Pick<Supplier, "id" | "code" | "name">;
  requisition?: Pick<Requisition, "id" | "req_number"> | null;
}

export interface ApInvoiceWithDetails extends ApInvoice {
  supplier?: Pick<Supplier, "id" | "code" | "name">;
  purchase_order?: Pick<PurchaseOrder, "id" | "po_number" | "total_amount">;
  receipt?: Pick<Receipt, "id" | "rcv_number"> | null;
}
